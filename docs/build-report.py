"""Build and render the report: python docs/build-report.py (reportlab, pymupdf)."""
from pathlib import Path
import sys
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.tools' / 'pdf'))
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether
import pymupdf as fitz

output = ROOT / 'output' / 'pdf'
output.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='ReportTitle', fontName='Helvetica-Bold', fontSize=25, leading=29, textColor=colors.HexColor('#17324d'), spaceAfter=13))
styles.add(ParagraphStyle(name='Section', fontName='Helvetica-Bold', fontSize=13, leading=17, textColor=colors.HexColor('#17324d'), spaceBefore=15, spaceAfter=7, keepWithNext=True))
styles.add(ParagraphStyle(name='Copy', fontName='Helvetica', fontSize=10, leading=14, spaceAfter=9))

def footer(canvas, document):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#d5dfe8'))
    canvas.line(48, 42, 564, 42)
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(colors.HexColor('#53677b'))
    canvas.drawString(48, 29, 'GROUP 33  |  CIS 3339  |  SPRINT 3')
    canvas.drawRightString(564, 29, str(document.page))
    canvas.restoreState()

story = []
for block in (ROOT / 'docs' / 'TECHNICAL-REPORT.md').read_text(encoding='utf-8').strip().split('\n\n'):
    heading, separator, remainder = block.partition('\n')
    if block.startswith('# '):
        story.append(Paragraph(escape(heading[2:]), styles['ReportTitle']))
        if remainder:
            story.append(Paragraph(escape(remainder), styles['Copy']))
    elif block.startswith('## '):
        story.append(Paragraph(escape(heading[3:]), styles['Section']))
        if remainder:
            story.append(Paragraph(escape(remainder), styles['Copy']))
    else:
        story.append(Paragraph(escape(block).replace('\n', '<br/>'), styles['Copy']))

pdf = output / 'Sprint-3-Technical-Report.pdf'
SimpleDocTemplate(str(pdf), pagesize=(612, 792), rightMargin=48, leftMargin=48, topMargin=48, bottomMargin=58,
                  title='Group 33 Sprint 3 Technical Report', author='Group 33').build(story, onFirstPage=footer, onLaterPages=footer)
renders = ROOT / 'tmp' / 'pdfs'
renders.mkdir(parents=True, exist_ok=True)
with fitz.open(pdf) as document:
    for index, page in enumerate(document):
        page.get_pixmap(matrix=fitz.Matrix(1.3, 1.3)).save(renders / f'report-{index + 1}.png')
    print(f'Created and rendered {len(document)} pages: {pdf}')
