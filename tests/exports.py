"""Ouvre chaque fichier exporté avec les bibliothèques de référence. Usage : python exports.py DOSSIER"""
import sys, glob, os, zipfile, warnings
from xml.dom import minidom
from docx import Document
from pptx import Presentation
from pypdf import PdfReader
warnings.simplefilter("error")
bad = 0; n = 0
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*"))):
    ext = f.rsplit(".", 1)[1]
    try:
        if ext in ("docx", "pptx"):
            z = zipfile.ZipFile(f); assert z.testzip() is None
            for m in z.namelist():
                if m.endswith((".xml", ".rels")): minidom.parseString(z.read(m))
        if ext == "docx":
            d = Document(f); assert any(p.text.strip() for p in d.paragraphs) or len(d.inline_shapes)  # infographie et carte : le dessin porte le titre
        elif ext == "pptx":
            P = Presentation(f); W, H = P.slide_width, P.slide_height
            for i, s in enumerate(P.slides, 1):
                ids = [x.shape_id for x in s.shapes]; assert len(ids) == len(set(ids)), f"identifiants en double, diapo {i}"
                for x in s.shapes: assert x.left >= -1 and x.top >= -1 and x.left + x.width <= W + 9999 and x.top + x.height <= H + 9999, f"hors cadre, diapo {i} : {x.name}"
        elif ext == "pdf":
            r = PdfReader(f, strict=True); assert len(r.pages) and any(p.extract_text().strip() for p in r.pages)
            t = "\n".join(p.extract_text() for p in r.pages)
        elif ext == "png": 
            with open(f, "rb") as h: assert h.read(8) == b"\x89PNG\r\n\x1a\n"
        n += 1
    except Exception as e:
        bad += 1; print("ECHEC", os.path.basename(f), type(e).__name__, str(e)[:200])
print(f"exports ouverts : {n}, en échec : {bad}"); sys.exit(bool(bad))
