"""Generate A4 market posters; run after next build (uses its embedded Geist font)."""
from pathlib import Path
import math
import fitz
import cv2
import qrcode
from fontTools.ttLib import TTFont as Font
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4

out = Path('output/pdf'); out.mkdir(parents=True, exist_ok=True)
tmp = Path('tmp/pdfs'); tmp.mkdir(parents=True, exist_ok=True)
for path in Path('.next/static/media').glob('*.woff2'):
    font = Font(path)
    if font['name'].getDebugName(1) == 'Geist' and all(ord(c) in font.getBestCmap() for c in 'ANYWEARSgood choicebtw.'):
        for weight, name in [(400, 'Geist'), (700, 'GeistBold')]:
            f = Font(path)
            if 'fvar' in f: f = instantiateVariableFont(f, {'wght': weight}, inplace=True)
            f.flavor = None; dest = tmp / (name + '.ttf'); f.save(dest)
            pdfmetrics.registerFont(TTFont(name, str(dest)))
        break
else: raise RuntimeError('Build first: Geist Latin font not found')
W,H=A4; M=48; BLUE='#1e1ea4'; BLACK='#242424'
c=canvas.Canvas(str(out/'anywears-market-a4-duplex.pdf'), pagesize=A4)
c.setTitle('Anywears World — Market discovery and payment')
def text(x,y,value,size=12,font='Geist',colour=BLACK):
    c.setFillColor(colour);c.setFont(font,size);c.drawString(x,y,value)
def squiggle(x,y,width):
    c.setStrokeColorRGB(.8,.08,.1);c.setLineWidth(1.15)
    p=c.beginPath();p.moveTo(x,y)
    for i in range(1,int(width*2)+1):p.lineTo(x+i/2,y+1.5*math.sin(i/2*math.pi/4))
    c.drawPath(p)
def qr(url,x,y,size):
    matrix=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=4)
    matrix.add_data(url);matrix.make(fit=True);cells=matrix.get_matrix();unit=size/len(cells)
    c.setFillColorRGB(0,0,0)
    for row,line in enumerate(cells):
        for col,on in enumerate(line):
            if on:c.rect(x+col*unit,y+(len(cells)-row-1)*unit,unit,unit,stroke=0,fill=1)
    c.linkURL(url,(x,y,x+size,y+size),relative=0)
def frame():
    text(M,H-M-14,'ANYWEARS.WORLD',14,'GeistBold')
    c.saveState();c.translate(W-M,M+12);c.rotate(180);text(0,0,'ANYWEARS.WORLD',12,'GeistBold');c.restoreState()
for page,url in enumerate(['https://anywears.world','https://www.anywears.world/pay']):
    frame()
    if page==0:
        text(M,650,'good choice',76,'GeistBold');text(M,570,'btw.',76,'GeistBold')
        text(M,505,'Independent fashion archive.',21)
        text(M,473,'Sourced from anywhere.',21,colour=BLUE);text(M,443,'With love.',21,colour=BLUE)
        qr(url,M-16,205,202)
        label='https://anywears.world';text(M,185,label,17,colour=BLUE);squiggle(M,179,pdfmetrics.stringWidth(label,'Geist',17))
        text(M,117,'Visit https://anywears.world/intelligence',12)
        text(M,98,'for fashion insights :~)',12)
    else:
        text(M-7,535,'PAY',182,'GeistBold')
        qr(url,M-18,210,300)
        label='anywears.world/pay';text(M,180,label,21,colour=BLUE);squiggle(M,174,pdfmetrics.stringWidth(label,'Geist',21))
        c.drawImage(ImageReader('public/images/branding/asterisk.png'),W-M-48,115,48,48,mask='auto',preserveAspectRatio=True)
    c.showPage()
c.save()
doc=fitz.open(out/'anywears-market-a4-duplex.pdf')
for i,page in enumerate(doc):
    assert abs(page.rect.width-W)<.1 and abs(page.rect.height-H)<.1
    path=out/f'anywears-market-page-{i+1}.png';page.get_pixmap(matrix=fitz.Matrix(2,2)).save(path)
    value,_,_=cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(path)))
    expected=['https://anywears.world','https://www.anywears.world/pay'][i]
    assert value==expected,(value,expected)
    single=fitz.open();single.insert_pdf(doc,from_page=i,to_page=i);single.save(out/f'anywears-market-page-{i+1}.pdf')
    print(f'Page {i+1}: A4 verified; QR -> {value}')
