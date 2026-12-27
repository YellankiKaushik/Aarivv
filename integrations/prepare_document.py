"""Offline trusted document preparation: real PDFium rasterization, static
image re-encoding and optional LibreOffice DOCX conversion. No network/API.
Only use a locally trusted file. Never run a native parser on public uploads.
"""
import argparse
import io
import os
from pathlib import Path,PurePosixPath
import re
import stat
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

MAX_BYTES=1_000_000
MAX_SOURCE=10_000_000
MAX_PIXELS=8_000_000
def package_pages(images):
    if not 1<=len(images)<=5:raise ValueError("Choose a document containing 1-5 pages")
    for cap,quality in [(1250,90),(1100,80),(1000,70),(800,60)]:
        out=io.BytesIO()
        with zipfile.ZipFile(out,"w",compression=zipfile.ZIP_STORED) as archive:
            for i,original in enumerate(images,1):
                image=original.convert("RGB")
                image.thumbnail((cap,cap))
                image.info.clear()
                buf=io.BytesIO()
                image.save(buf,format="JPEG",quality=quality,optimize=True,progressive=False)
                archive.writestr(f"page-{i:02d}.jpg",buf.getvalue())
                image.close()
        result=out.getvalue()
        if len(result)<=MAX_BYTES:return result
    raise ValueError("Page archive remains too large; split or simplify the document")

def safe_source(path):
    path=Path(path).resolve(strict=True)
    if not path.is_file() or not 1<=path.stat().st_size<=MAX_SOURCE:raise ValueError("Choose a trusted local document up to 10 MB")
    return path

def render_pdf(path):
    import pypdfium2 as pdfium
    path=safe_source(path)
    pdf=pdfium.PdfDocument(path)
    images=[]
    try:
        if not 1<=len(pdf)<=5:raise ValueError("Split into 1-5 page files before rasterization")
        for i in range(len(pdf)):
            page=pdf[i]
            try:
                w,h=page.get_size()
                if not 1<=w<=20000 or not 1<=h<=20000:raise ValueError("Unsupported page dimensions")
                # Preserve actual page ratio and render at a bounded scale.
                bitmap=page.render(scale=min(1250/max(w,h),3))
                try:images.append(bitmap.to_pil().convert("RGB").copy())
                finally:bitmap.close()
            finally:page.close()
        return package_pages(images)
    finally:
        for image in images:image.close()
        pdf.close()

def render_images(path):
    from PIL import Image,ImageOps
    path=safe_source(path);images=[]
    # Strictly bounded decoded pixels before allocation; no GIF/animation.
    with Image.open(path,formats=["PNG","JPEG","TIFF"]) as image:
        frames=getattr(image,"n_frames",1)
        if not 1<=frames<=5 or frames>1 and image.format!="TIFF":raise ValueError("Unsupported animation or page count")
        pixels=0
        try:
            for i in range(frames):
                image.seek(i)
                w,h=image.size;pixels+=w*h
                if min(w,h)<1 or pixels>MAX_PIXELS:raise ValueError("Image pixel limit exceeded")
                oriented=ImageOps.exif_transpose(image)
                # Preserve transparent document backgrounds as white paper.
                if oriented.mode in ("RGBA","LA") or "transparency" in oriented.info:
                    rgba=oriented.convert("RGBA");page=Image.new("RGB",rgba.size,"white");page.paste(rgba,mask=rgba.getchannel("A"));rgba.close()
                else:page=oriented.convert("RGB")
                if oriented is not image:oriented.close()
                page.thumbnail((1250,1250))
                images.append(page)
            return package_pages(images)
        finally:
            for page in images:page.close()

def validate_docx(path):
    """Conservative OPC admission for a trusted local Office converter. No
    external relationships, macros, OLE, ActiveX, embedded packages or DDE."""
    path=safe_source(path)
    with zipfile.ZipFile(path) as z:
        files=z.infolist()
        if not 3<=len(files)<=150:raise ValueError("Invalid Word container")
        seen=set();total=0
        for f in files:
            name=f.filename;parts=PurePosixPath(name).parts
            if not name or not parts or name.startswith("/") or "\\" in name or any(p in (".","..") for p in parts) or not re.fullmatch(r"[A-Za-z0-9_./\[\]-]+",name) or "//" in name or name.lower() in seen or f.flag_bits&1 or stat.S_ISLNK(f.external_attr>>16) or f.compress_type not in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED):raise ValueError("Unsafe Word container member")
            seen.add(name.lower());total+=f.file_size
            if total>20_000_000 or f.file_size>5_000_000 or f.file_size>max(f.compress_size,1)*250:raise ValueError("Word archive resource limit exceeded")
            if re.search(r"(?i)(?:vba|activex|embeddings|oleobject|customxml|altchunk|package|\.bin$|\.exe$|\.dll$|\.js$)",name):raise ValueError("Active/embedded Word content denied")
            if f.is_dir():continue
            if not (name in ("[Content_Types].xml","_rels/.rels") or name.startswith(("word/","docProps/"))):raise ValueError("Unsupported Word component")
            if name.lower().endswith((".xml",".rels")):
                content=z.read(f)
                if b"\x00" in content or re.search(br"<!\s*(?:DOCTYPE|ENTITY)",content,re.I):raise ValueError("Unsafe XML")
                root=ET.fromstring(content)
                for node in root.iter():
                    tag=node.tag.rsplit("}",1)[-1].lower()
                    attrs=" ".join(str(v) for v in node.attrib.values()).lower()
                    target=node.attrib.get("Target","")
                    if node.attrib.get("TargetMode","").lower()=="external" or target and (not re.fullmatch(r"[A-Za-z0-9_./-]+",target) or target.startswith("/") or ".." in PurePosixPath(target).parts) or tag in ("oleobject","object","altchunk","control","subdoc","fldsimple","instrtext","fldchar") or any(x in attrs for x in ("vbaproject","macroenabled","oleobject","activex","attachedtemplate")):raise ValueError("Unsafe Word relationship or field")
            elif not name.lower().endswith((".png",".jpg",".jpeg")):raise ValueError("Unsupported Word media")
        if not {"[content_types].xml","_rels/.rels","word/document.xml"}.issubset(seen):raise ValueError("Missing Word document components")
    return path

def render_docx(path,office_converter):
    path=validate_docx(path)
    converter=Path(office_converter).resolve(strict=True)
    if not converter.is_file() or converter.name.lower() not in ("soffice","soffice.exe","soffice.com"):raise ValueError("Choose the official LibreOffice executable explicitly")
    with tempfile.TemporaryDirectory(prefix="aariv-doc-") as temp:
        dest=Path(temp)
        # A separate temporary profile avoids any existing Office config.
        safe_env={k:v for k,v in os.environ.items() if k.upper() in {"PATH","SYSTEMROOT","WINDIR","TEMP","TMP","HOME","USERPROFILE","LOCALAPPDATA","APPDATA","LANG","LC_ALL"}}
        subprocess.run([str(converter),"-env:UserInstallation="+(dest/"profile").as_uri(),"--headless","--nologo","--nodefault","--norestore","--convert-to","pdf","--outdir",str(dest),str(path)],cwd=dest,env=safe_env,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=True,timeout=30)
        pdf=dest/(path.stem+".pdf")
        if not pdf.is_file():raise ValueError("Office conversion did not produce a PDF")
        return render_pdf(pdf)

def rasterize(path,office_converter=None):
    path=safe_source(path)
    ext=path.suffix.lower()
    if ext==".pdf":return render_pdf(path)
    if ext in (".png",".jpg",".jpeg",".tif",".tiff"):return render_images(path)
    if ext==".docx" and office_converter:return render_docx(path,office_converter)
    raise ValueError("Use PDF, PNG, JPEG, TIFF or a validated DOCX with LibreOffice")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path);p.add_argument("zip",type=Path);p.add_argument("--trusted-local-file",action="store_true");p.add_argument("--office-converter",type=Path)
    a=p.parse_args()
    if not a.trusted_local_file or a.zip.suffix.lower()!=".zip":p.error("Explicit trusted-file confirmation and .zip output required")
    if a.zip.exists():p.error("Output already exists")
    data=rasterize(a.source,a.office_converter)
    with a.zip.open("xb") as output:output.write(data)
    print("Prepared bounded page ZIP. Review images before authorizing upload; no provider request made.")
