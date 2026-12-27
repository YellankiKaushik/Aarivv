import hashlib
import hmac
import io
import json
import tempfile
import unittest
import zipfile
from pathlib import Path
from rtc_gateway import admitted_offer
from prepare_document import rasterize,validate_docx

SECRET='a'*48
STAMP='1800000000'
SDP='v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\nc=IN IP4 10.0.0.2\r\na=fingerprint:sha-256 A0\r\na=ice-ufrag:abc\r\na=ice-pwd:fixture\r\na=candidate:1 1 UDP 1 169.254.169.254 4096 typ host\r\na=candidate:2 1 UDP 1 8.8.8.8 4096 typ host\r\n'
def signed(**changes):
    data={'id':'11111111-1111-4111-8111-111111111111','grant':'b'*64,'lang':'hi-IN','seconds':3,'type':'offer','sdp':SDP,**changes}
    raw=json.dumps(data).encode()
    return raw,hmac.new(SECRET.encode(),STAMP.encode()+b'\n'+raw,hashlib.sha256).hexdigest()

class GatewayTests(unittest.TestCase):
    def test_signed_audio_offer_uses_safe_candidates(self):
        raw,signature=signed()
        result=admitted_offer(raw,STAMP,signature,SECRET,now=int(STAMP))
        self.assertIn('8.8.8.8',result['sdp']);self.assertIn('c=IN IP4 0.0.0.0',result['sdp'])
        self.assertNotIn('169.254.169.254',result['sdp']);self.assertNotIn('10.0.0.2',result['sdp'])
    def test_invalid_signature_expiry_and_video_denied(self):
        raw,signature=signed()
        for sig,now in [('0'*64,int(STAMP)),(signature,int(STAMP)+21)]:
            with self.assertRaises(ValueError):admitted_offer(raw,STAMP,sig,SECRET,now=now)
        raw,signature=signed(sdp=SDP+'m=video 9 UDP/TLS/RTP/SAVPF 99\r\n')
        with self.assertRaises(ValueError):admitted_offer(raw,STAMP,signature,SECRET,now=int(STAMP))

class DocumentPreparation(unittest.TestCase):
    def test_real_tiff_frames_render_in_order(self):
        from PIL import Image
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'pages.tiff'
            a=Image.new('RGB',(90,50),'red');b=Image.new('RGB',(40,80),'blue')
            a.save(p,save_all=True,append_images=[b]);a.close();b.close()
            with zipfile.ZipFile(io.BytesIO(rasterize(p))) as z:
                self.assertEqual(z.namelist(),['page-01.jpg','page-02.jpg'])
                for name,dimensions in zip(z.namelist(),[(90,50),(40,80)]):
                    with Image.open(io.BytesIO(z.read(name))) as page:self.assertEqual(page.size,dimensions)
    def test_office_container_restricts_external_links_and_active_content(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'file.docx'
            def create(rels='<Relationships/>',document='<document/>',other=None):
                with zipfile.ZipFile(p,'w') as z:
                    z.writestr('[Content_Types].xml','<Types/>');z.writestr('_rels/.rels',rels);z.writestr('word/document.xml',document)
                    if other:z.writestr(other,b'fixture')
            create();self.assertEqual(validate_docx(p),p.resolve())
            for changes in [{'rels':'<Relationships><Relationship TargetMode="External" Target="https://example.test"/></Relationships>'},{'document':'<document><instrText>INCLUDETEXT</instrText></document>'},{'other':'word/../evil.xml'},{'other':'word/vbaProject.bin'}]:
                create(**changes)
                with self.assertRaises(ValueError):validate_docx(p)
    def test_pdfium_real_two_page_render_if_installed(self):
        try:import pypdfium2
        except ImportError:self.skipTest('optional PDFium wheel unavailable')
        from PIL import Image
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'two.pdf';a=Image.new('RGB',(80,120),'white');b=Image.new('RGB',(120,80),'white')
            a.save(p,save_all=True,append_images=[b]);a.close();b.close()
            with zipfile.ZipFile(io.BytesIO(rasterize(p))) as z:
                self.assertEqual(len(z.namelist()),2)

if __name__=='__main__':unittest.main()
