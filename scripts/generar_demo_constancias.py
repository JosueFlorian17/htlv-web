"""
Genera datos locales para probar el portal de constancias:
- Excel con columnas: Nombres y Apellidos (una sola columna) y Correo electronico
- PDFs individuales nombrados con patron: nombre-apellido-constancia-webinar-xxx.pdf
- Dos eventos: uno vigente (30 dias) y uno expirado (> 1 mes) para probar la regla de expiracion.
"""

from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent.parent
DEMO_DIR = ROOT / "constancias_demo"
LOGO_PATH = ROOT / "frontend" / "public" / "logos" / "LogoRedHTLV_FondoBlanco_ES.png"


def crear_pdf_constancia(
    output_path: Path,
    nombre_completo: str,
    cuerpo_html: str,
):
    """Genera un PDF de constancia en formato A4 horizontal manteniendo el estilo institucional."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(output_path), pagesize=landscape(A4))
    width, height = landscape(A4)

    # Fondo sutil y bordes institucionales Red HTLV
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.rect(0, 0, width, height, fill=1, stroke=0)

    c.setStrokeColor(colors.HexColor("#003B49"))
    c.setLineWidth(4)
    c.rect(28, 28, width - 56, height - 56, fill=0, stroke=1)

    c.setStrokeColor(colors.HexColor("#E5A400"))
    c.setLineWidth(1.5)
    c.rect(38, 38, width - 76, height - 76, fill=0, stroke=1)

    # Logo superior si existe
    if LOGO_PATH.exists():
        try:
            c.drawImage(
                str(LOGO_PATH),
                width / 2 - 95,
                height - 135,
                width=190,
                height=70,
                preserveAspectRatio=True,
                mask="auto",
            )
        except Exception:
            pass

    # Titulo principal segun referencia
    c.setFillColor(colors.HexColor("#087E8B"))
    c.setFont("Helvetica-Bold", 32)
    c.drawCentredString(width / 2, height - 188, "CONSTANCIA")

    c.setFillColor(colors.HexColor("#003B49"))
    c.setFont("Helvetica-Bold", 14)
    c.drawCentredString(width / 2, height - 214, "D E   A S I S T E N C I A")

    # Nombre del participante
    c.setFillColor(colors.HexColor("#002538"))
    c.setFont("Helvetica-Bold", 25)
    c.drawCentredString(width / 2, height - 275, nombre_completo)

    # Linea decorativa
    c.setStrokeColor(colors.HexColor("#A10D3A"))
    c.setLineWidth(2)
    c.line(width / 2 - 220, height - 292, width / 2 + 220, height - 292)

    # Cuerpo del certificado con texto oficial de la referencia
    body_style = ParagraphStyle(
        "ConstanciaBody",
        fontName="Helvetica",
        fontSize=14,
        leading=22,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#1E293B"),
    )
    p = Paragraph(cuerpo_html, body_style)
    max_w = 560
    _, p_height = p.wrap(max_w, 200)
    p.drawOn(c, (width - max_w) / 2, height - 328 - p_height)

    # Pie institucional limpio (sin menciones a demo o prueba)
    c.setFillColor(colors.HexColor("#64748B"))
    c.setFont("Helvetica", 9.5)
    c.drawCentredString(
        width / 2,
        65,
        "Red Internacional de Investigación e Innovación en HTLV · Universidad Peruana Cayetano Heredia (UPCH) · htlvnetwork.org",
    )

    c.showPage()
    c.save()


def crear_excel_participantes(xlsx_path: Path, filas: list[tuple[str, str]]):
    """Crea un Excel con una columna de Nombre y Apellido (en ese orden) y otra de Correo."""
    xlsx_path.parent.mkdir(parents=True, exist_ok=True)
    wb = Workbook()
    ws = wb.active
    ws.title = "Participantes"

    headers = ["Nombres y Apellidos", "Correo electrónico"]
    ws.append(headers)

    header_fill = PatternFill(start_color="003B49", end_color="003B49", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    for col_idx in range(1, 3):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="left", vertical="center")

    for nombre, correo in filas:
        ws.append([nombre, correo])

    ws.column_dimensions["A"].width = 38
    ws.column_dimensions["B"].width = 36
    wb.save(xlsx_path)


def main():
    # ==========================================================
    # EVENTO 1 (VIGENTE POR 30 DIAS): Webinar Dia Mundial del HTLV
    # ==========================================================
    ev1_dir = DEMO_DIR / "webinar-htlv-dic-2026"
    ev1_pdfs = ev1_dir / "pdfs"

    participantes_ev1 = [
        ("Carlos Mendoza", "carlos.mendoza@gmail.com", "carlos-mendoza-constancia-webinar-htlv.pdf"),
        ("María José Fernández Quispe", "maria.fernandez@upch.pe", "maria-fernandez-constancia-webinar-htlv.pdf"),
        ("Luis Alberto De la Cruz Paredes", "luis.delacruz@hotmail.com", "luis-delacruz-constancia-webinar-htlv.pdf"),
        ("Ana Lucía Vargas", "ANA.VARGAS@OUTLOOK.COM", "ana-vargas-constancia-webinar-htlv.pdf"),
        ("Jorge Ramos Castillo", "jorge.ramos@gmail.com", "jorge-ramos-constancia-webinar-htlv.pdf"),
        ("Sofía Paredes Morales", "sofia.paredes@yahoo.com", "sofia-paredes-constancia-webinar-htlv.pdf"),
        ("Elena Torres Ríos", "elena.torres@gmail.com", None),
    ]

    filas_excel_ev1 = [(nombre, correo) for nombre, correo, _ in participantes_ev1]
    crear_excel_participantes(ev1_dir / "participantes_simulados.xlsx", filas_excel_ev1)

    cuerpo_ev1 = (
        'Por haber asistido al webinar <b>“DÍA MUNDIAL DEL HTLV: ROMPAMOS EL SILENCIO”</b>, '
        'organizado por la Red Internacional de Investigación e Innovación en HTLV, '
        'realizado el 10 de noviembre de 2026, en modalidad virtual, con una duración de una (1) hora.'
    )

    for nombre, _, pdf_name in participantes_ev1:
        if pdf_name:
            crear_pdf_constancia(ev1_pdfs / pdf_name, nombre, cuerpo_ev1)

    crear_pdf_constancia(
        ev1_pdfs / "roberto-silva-constancia-webinar-htlv.pdf",
        "Roberto Silva",
        cuerpo_ev1,
    )

    # ==========================================================
    # EVENTO 2 (EXPIRADO > 1 MES): Curso HTLV Anterior
    # ==========================================================
    ev2_dir = DEMO_DIR / "curso-htlv-anterior"
    ev2_pdfs = ev2_dir / "pdfs"
    participantes_ev2 = [
        ("Lucía Gómez Salazar", "lucia.gomez@gmail.com", "lucia-gomez-constancia-curso-htlv.pdf"),
    ]
    crear_excel_participantes(
        ev2_dir / "participantes_simulados.xlsx",
        [(n, c) for n, c, _ in participantes_ev2],
    )
    cuerpo_ev2 = (
        'Por haber asistido al curso <b>“RETROVIRUS HUMANOS Y HTLV”</b>, '
        'organizado por la Red Internacional de Investigación e Innovación en HTLV, '
        'realizado el 15 de octubre de 2026, en modalidad virtual, con una duración de dos (2) horas.'
    )
    crear_pdf_constancia(
        ev2_pdfs / "lucia-gomez-constancia-curso-htlv.pdf",
        "Lucía Gómez Salazar",
        cuerpo_ev2,
    )

    print("Constancias actualizadas correctamente en:", DEMO_DIR)


if __name__ == "__main__":
    main()
