"""Render StoryNest print HTML to PDF with WeasyPrint (handles Telugu and Hindi shaping).
Usage: python3 tools/make_pdf.py book.html out.pdf"""
import sys
from weasyprint import HTML

src, out = sys.argv[1], sys.argv[2]
HTML(filename=src).write_pdf(out)
print("wrote", out)
