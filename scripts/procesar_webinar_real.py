"""
Procesa la lista real del Webinar "DIA MUNDIAL DEL HTLV: ROMPAMOS EL SILENCIO" (10 de noviembre de 2026):
- Lee el CSV oficial de participantes
- Normaliza nombres (Smart Title Case) y correos (multiples correos y sin tildes)
- Genera cada PDF individual con el estilo institucional actual, logo mas grande y sin texto gris inferior
- Construye el indice seguro en frontend/public/api/constancias_data/webinar-dia-mundial-htlv-2026/
  dejando un unico evento activo vigente por 30 dias.
"""

import csv
import hashlib
import json
import re
import secrets
import shutil
import unicodedata
from datetime import datetime, timedelta
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "constancias_real" / "participantes_webinar_dia_mundial_htlv_2026.csv"
PDFS_LOCAL_DIR = ROOT / "constancias_real" / "pdfs"
DATA_ROOT = ROOT / "frontend" / "public" / "api" / "constancias_data"
LOGO_PATH = ROOT / "frontend" / "public" / "logos" / "LogoRedHTLV_FondoBlanco_ES.png"

SLUG = "webinar-dia-mundial-htlv-2026"
TITULO_ES = "Webinar “DÍA MUNDIAL DEL HTLV: ROMPAMOS EL SILENCIO”"
TITULO_EN = "Webinar “WORLD HTLV DAY: LET'S BREAK THE SILENCE”"
FECHA_EVENTO = "2026-11-10"
DIAS_VIGENCIA = 30

PARTICULAS_MINUS = {"de", "del", "la", "las", "los", "y", "e"}


def quitar_tildes(texto: str) -> str:
    nfkd = unicodedata.normalize("NFKD", texto)
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch))


def formatear_nombre(nombre_raw: str) -> str:
    """Normaliza mayusculas/minusculas preservando tildes y particulas en minuscula."""
    palabras = re.sub(r"\s+", " ", nombre_raw.strip()).split(" ")
    resultado = []
    for i, pal in enumerate(palabras):
        low = pal.lower()
        if i > 0 and low in PARTICULAS_MINUS:
            resultado.append(low)
        elif pal.isupper() or pal.islower():
            # Capitaliza palabras todo en mayuscula o todo en minuscula
            resultado.append(low.capitalize())
        else:
            # Mantiene capitalizacion mixta valida, asegurando inicial mayuscula
            resultado.append(pal[0].upper() + pal[1:])
    return " ".join(resultado)


def slugificar_archivo(nombre: str) -> str:
    s = quitar_tildes(nombre).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def extraer_correos(correo_cell: str) -> list[str]:
    """Extrae uno o mas correos validos de la celda y agrega variante sin tildes si aplica."""
    tokens = re.split(r"[\s,;]+", correo_cell.strip())
    correos = []
    vistos = set()
    for tok in tokens:
        c = tok.strip().lower()
        if "@" not in c:
            continue
        for variante in (c, quitar_tildes(c)):
            if variante and variante not in vistos:
                vistos.add(variante)
                correos.append(variante)
    return correos


def crear_pdf_constancia(output_path: Path, nombre_completo: str):
    """Genera el PDF manteniendo el estilo institucional, logo mas grande y sin texto gris inferior."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(output_path), pagesize=landscape(A4))
    width, height = landscape(A4)

    # Fondo blanco puro y doble marco institucional
    c.setFillColor(colors.white)
    c.rect(0, 0, width, height, fill=1, stroke=0)

    c.setStrokeColor(colors.HexColor("#003B49"))
    c.setLineWidth(4)
    c.rect(28, 28, width - 56, height - 56, fill=0, stroke=1)

    c.setStrokeColor(colors.HexColor("#E5A400"))
    c.setLineWidth(1.5)
    c.rect(38, 38, width - 76, height - 76, fill=0, stroke=1)

    # Logo superior mas grande y centrado
    if LOGO_PATH.exists():
        try:
            logo_w = 270
            logo_h = 100
            c.drawImage(
                str(LOGO_PATH),
                (width - logo_w) / 2,
                height - 154,
                width=logo_w,
                height=logo_h,
                preserveAspectRatio=True,
                mask="auto",
            )
        except Exception:
            pass

    # Titulo completo de la red debajo del logo
    c.setFillColor(colors.HexColor("#003B49"))
    c.setFont("Helvetica-Bold", 13)
    c.drawCentredString(width / 2, height - 182, "RED INTERNACIONAL DE INVESTIGACIÓN E INNOVACIÓN EN HTLV")

    # Titulo principal
    c.setFillColor(colors.HexColor("#087E8B"))
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width / 2, height - 228, "CONSTANCIA DE PARTICIPACIÓN")

    # Nombre completo del participante (ajuste suave de tamano si es largo)
    font_size_nombre = 25 if len(nombre_completo) <= 32 else (22 if len(nombre_completo) <= 42 else 19)
    c.setFillColor(colors.HexColor("#002538"))
    c.setFont("Helvetica-Bold", font_size_nombre)
    c.drawCentredString(width / 2, height - 298, nombre_completo)

    # Linea decorativa debajo del nombre
    c.setStrokeColor(colors.HexColor("#A10D3A"))
    c.setLineWidth(2)
    c.line(width / 2 - 230, height - 315, width / 2 + 230, height - 315)

    # Texto oficial del webinar segun referencia
    cuerpo_html = (
        'Por haber asistido al webinar <b>“DÍA MUNDIAL DEL HTLV: ROMPAMOS EL SILENCIO”</b>, '
        'organizado por la Red Internacional de Investigación e Innovación en HTLV, '
        'realizado el 10 de noviembre de 2026, en modalidad virtual, con una duración de una (1) hora.'
    )
    body_style = ParagraphStyle(
        "ConstanciaBody",
        fontName="Helvetica",
        fontSize=14.5,
        leading=23,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#1E293B"),
    )
    p = Paragraph(cuerpo_html, body_style)
    max_w = 570
    _, p_height = p.wrap(max_w, 220)
    p.drawOn(c, (width - max_w) / 2, height - 352 - p_height)

    # Sin texto gris inferior (eliminado segun indicacion)
    c.showPage()
    c.save()


def main():
    if not CSV_PATH.exists():
        raise FileNotFoundError(f"No se encontro CSV en: {CSV_PATH}")

    # Limpiar eventos anteriores en constancias_data para dejar solo el evento activo
    if DATA_ROOT.exists():
        for item in DATA_ROOT.iterdir():
            if item.is_dir():
                shutil.rmtree(item)
    DATA_ROOT.mkdir(parents=True, exist_ok=True)
    (DATA_ROOT / ".htaccess").write_text("Require all denied\nDeny from all\n", encoding="utf-8")

    if PDFS_LOCAL_DIR.exists():
        shutil.rmtree(PDFS_LOCAL_DIR)
    PDFS_LOCAL_DIR.mkdir(parents=True, exist_ok=True)

    evento_dir = DATA_ROOT / SLUG
    evento_pdfs_dir = evento_dir / "pdfs"
    evento_pdfs_dir.mkdir(parents=True, exist_ok=True)

    ahora = datetime.now()
    expira_str = (ahora + timedelta(days=DIAS_VIGENCIA)).strftime("%Y-%m-%d %H:%M:%S")

    participantes_index = {}
    pendientes_incompleto = {}
    pdfs_generados = 0
    personas_si = 0
    personas_no = 0

    with CSV_PATH.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            raw_nombre = (row.get("Nombre y apellidos") or "").strip()
            raw_correo = (row.get("Correo electrónico") or "").strip()
            estado = (row.get("¿Recibieron constancia?") or "").strip()

            correos = extraer_correos(raw_correo)
            if not raw_nombre or not correos:
                continue

            if estado.lower().startswith("si") or estado.lower().startswith("sí"):
                personas_si += 1
                nombre_limpio = formatear_nombre(raw_nombre)
                pdf_filename = f"{slugificar_archivo(nombre_limpio)}-constancia-webinar-htlv.pdf"
                local_pdf_path = PDFS_LOCAL_DIR / pdf_filename

                crear_pdf_constancia(local_pdf_path, nombre_limpio)
                pdfs_generados += 1

                digest = hashlib.sha256(f"{SLUG}:{correos[0]}:{secrets.token_hex(8)}".encode()).hexdigest()[:20]
                internal_pdf_name = f"const_{digest}.pdf"
                shutil.copy2(local_pdf_path, evento_pdfs_dir / internal_pdf_name)

                nombre_descarga = f"Constancia_RedHTLV_{re.sub(r'[^A-Za-z0-9_-]', '_', quitar_tildes(nombre_limpio).replace(' ', '_'))}.pdf"

                for correo in correos:
                    participantes_index[correo] = {
                        "nombre": nombre_limpio,
                        "correo": correo,
                        "pdf_interno": internal_pdf_name,
                        "nombre_descarga": nombre_descarga,
                        "pdf_origen": pdf_filename,
                    }
            else:
                personas_no += 1
                for correo in correos:
                    pendientes_incompleto[correo] = {
                        "nombre_registrado": raw_nombre,
                        "motivo": estado,
                    }

    evento_meta = {
        "slug": SLUG,
        "titulo_es": TITULO_ES,
        "titulo_en": TITULO_EN,
        "fecha_evento": FECHA_EVENTO,
        "creado_en": ahora.strftime("%Y-%m-%d %H:%M:%S"),
        "expira_en": expira_str,
    }

    indice_data = {
        "secret": secrets.token_hex(32),
        "evento": evento_meta,
        "participantes": participantes_index,
        "pendientes_nombre_incompleto": pendientes_incompleto,
    }

    (evento_dir / "indice.json").write_text(
        json.dumps(indice_data, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (DATA_ROOT / "eventos.json").write_text(
        json.dumps([evento_meta], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"Procesamiento completado para: {TITULO_ES}")
    print(f"  - Personas con constancia emitida (Si): {personas_si}")
    print(f"  - Correos totales mapeados (incluye multiples/variantes): {len(participantes_index)}")
    print(f"  - Personas con nombre incompleto (No): {personas_no} ({len(pendientes_incompleto)} correos)")
    print(f"  - PDFs generados en: {PDFS_LOCAL_DIR}")
    print(f"  - Vigencia hasta: {expira_str}")


if __name__ == "__main__":
    main()
