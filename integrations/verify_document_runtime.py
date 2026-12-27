"""Operator-only non-network PDFium/LibreOffice rendering of original synthetic pages."""
import argparse
import io
import json
import tempfile
from pathlib import Path
import zipfile
from PIL import Image,ImageDraw
from prepare_document import rasterize


def inspect_archive(raw,expected):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        assert z.namelist()==[f'page-{i:02d}.jpg' for i in range(1,expected+1)]
        dims=[]
        for name in z.namelist():
            with Image.open(io.BytesIO(z.read(name))) as page:
                page.load();assert page.format=='JPEG' and max(page.size)<=1250
                assert page.getextrema()!=((255,255),(255,255),(255,255)), 'Blank page'
                dims.append(page.size)
        return dims


def create_docx(path):
    ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
    types='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
    rels='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
    table='<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="2400"/><w:gridCol w:w="2400"/></w:tblGrid><w:tr><w:tc><w:p><w:r><w:t>Task</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>10 min</w:t></w:r></w:p></w:tc></w:tr></w:tbl>'
    doc=f'<w:document xmlns:w="{ns}"><w:body><w:p><w:r><w:t>Aariv original synthetic notice</w:t></w:r></w:p>{table}<w:p><w:r><w:br w:type="page"/><w:t>Read chapter two.</w:t></w:r></w:p><w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>'
    with zipfile.ZipFile(path,'w') as z:
        z.writestr('[Content_Types].xml',types);z.writestr('_rels/.rels',rels);z.writestr('word/document.xml',doc)


def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--office-converter',type=Path);args=p.parse_args()
    with tempfile.TemporaryDirectory(prefix='aariv-render-') as d:
        root=Path(d);pdf=root/'synthetic.pdf';a=Image.new('RGB',(600,900),'white');b=Image.new('RGB',(900,600),'white')
        for i,img in enumerate((a,b),1):
            draw=ImageDraw.Draw(img);draw.text((30,30),f'Original Aariv page {i}',fill='black');draw.rectangle((40,120,400,240),outline='black',width=4);draw.line((220,120,220,240),fill='black',width=4);draw.text((60,150),'Read',fill='black');draw.text((240,150),'10 min',fill='black')
        a.save(pdf,save_all=True,append_images=[b]);a.close();b.close()
        dims=inspect_archive(rasterize(pdf),2);assert dims[0][0]<dims[0][1] and dims[1][0]>dims[1][1]
        report={'pdfium':'PASS (actual native rendering)','pageDimensions':dims,'providerRequests':0,'libreOffice':'not requested'}
        if args.office_converter:
            docx=root/'synthetic.docx';create_docx(docx);report['docxDimensions']=inspect_archive(rasterize(docx,args.office_converter),2);report['libreOffice']='PASS (actual local conversion)'
        print(json.dumps(report))


if __name__=='__main__':main()
