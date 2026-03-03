import io
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.units import inch, cm
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit


def generate_certificate_pdf(certificate):
    """Generate a styled PDF certificate and return as bytes."""
    buffer = io.BytesIO()
    width, height = landscape(A4)
    c = canvas.Canvas(buffer, pagesize=landscape(A4))

    # --- Colors ---
    purple = HexColor('#a435f0')
    dark_purple = HexColor('#5624d0')
    dark = HexColor('#1a1a2e')
    gray = HexColor('#6b7280')
    light_bg = HexColor('#f8f7ff')

    # --- Background ---
    c.setFillColor(light_bg)
    c.rect(0, 0, width, height, fill=True, stroke=False)

    # --- Decorative border ---
    c.setStrokeColor(purple)
    c.setLineWidth(3)
    c.roundRect(30, 30, width - 60, height - 60, 15)

    # Inner border
    c.setStrokeColor(dark_purple)
    c.setLineWidth(1)
    c.roundRect(40, 40, width - 80, height - 80, 12)

    # --- Top decorative line ---
    c.setFillColor(purple)
    c.rect(width / 2 - 100, height - 75, 200, 4, fill=True, stroke=False)

    # --- Header: "CERTIFICATE" ---
    c.setFont('Helvetica', 14)
    c.setFillColor(gray)
    y = height - 110
    c.drawCentredString(width / 2, y, 'CERTIFICATE')

    # --- "OF COMPLETION" ---
    y -= 35
    c.setFont('Helvetica-Bold', 32)
    c.setFillColor(dark)
    c.drawCentredString(width / 2, y, 'OF COMPLETION')

    # --- Decorative line under title ---
    y -= 15
    c.setStrokeColor(purple)
    c.setLineWidth(2)
    c.line(width / 2 - 80, y, width / 2 + 80, y)

    # --- "This is to certify that" ---
    y -= 35
    c.setFont('Helvetica', 13)
    c.setFillColor(gray)
    c.drawCentredString(width / 2, y, 'This is to certify that')

    # --- Student Name ---
    y -= 40
    c.setFont('Helvetica-Bold', 28)
    c.setFillColor(dark_purple)
    name = certificate.student_name
    c.drawCentredString(width / 2, y, name)

    # --- Underline for name ---
    name_width = c.stringWidth(name, 'Helvetica-Bold', 28)
    y -= 5
    c.setStrokeColor(purple)
    c.setLineWidth(1.5)
    c.line(width / 2 - name_width / 2, y, width / 2 + name_width / 2, y)

    # --- "has successfully completed the course" ---
    y -= 30
    c.setFont('Helvetica', 13)
    c.setFillColor(gray)
    c.drawCentredString(width / 2, y, 'has successfully completed the course')

    # --- Course Title ---
    y -= 35
    c.setFont('Helvetica-Bold', 20)
    c.setFillColor(dark)
    title = certificate.course_title
    # Handle long titles
    lines = simpleSplit(title, 'Helvetica-Bold', 20, width - 200)
    for line in lines:
        c.drawCentredString(width / 2, y, line)
        y -= 28

    # --- Issued date ---
    y -= 15
    c.setFont('Helvetica', 11)
    c.setFillColor(gray)
    date_str = certificate.issued_at.strftime('%B %d, %Y')
    c.drawCentredString(width / 2, y, f'Issued on {date_str}')

    # --- Bottom section: Instructor + Certificate ID ---
    bottom_y = 90

    # Instructor signature area
    if certificate.instructor_name:
        c.setFont('Helvetica', 10)
        c.setFillColor(gray)
        c.drawCentredString(width / 2 - 150, bottom_y + 20, '____________________________')
        c.drawCentredString(width / 2 - 150, bottom_y, certificate.instructor_name)
        c.setFont('Helvetica', 9)
        c.drawCentredString(width / 2 - 150, bottom_y - 14, 'Instructor')

    # EduBridge branding
    c.setFont('Helvetica-Bold', 16)
    c.setFillColor(purple)
    c.drawCentredString(width / 2, bottom_y, 'EduBridge')
    c.setFont('Helvetica', 9)
    c.setFillColor(gray)
    c.drawCentredString(width / 2, bottom_y - 14, 'Decentralized Learning Platform')

    # Certificate ID
    c.setFont('Helvetica', 8)
    c.setFillColor(gray)
    cert_id = str(certificate.certificate_id)
    c.drawCentredString(width / 2 + 150, bottom_y + 20, '____________________________')
    c.setFont('Helvetica', 9)
    c.drawCentredString(width / 2 + 150, bottom_y, f'ID: {cert_id[:18]}')
    c.setFont('Helvetica', 9)
    c.drawCentredString(width / 2 + 150, bottom_y - 14, 'Verification ID')

    # --- Corner decorations ---
    for x, y_pos in [(60, height - 60), (width - 60, height - 60), (60, 60), (width - 60, 60)]:
        c.setFillColor(purple)
        c.circle(x, y_pos, 4, fill=True, stroke=False)

    # --- Bottom decorative line ---
    c.setFillColor(purple)
    c.rect(width / 2 - 100, 55, 200, 4, fill=True, stroke=False)

    c.showPage()
    c.save()
    buffer.seek(0)
    return buffer
