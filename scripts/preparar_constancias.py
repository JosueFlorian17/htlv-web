"""
Script preparador de constancias para Red HTLV.
Cruza un archivo Excel (Nombres y Apellidos en 1 columna + Correo) contra
una carpeta de archivos PDF (ej. nombre-apellido-constancia-webinar-xxx.pdf)
usando normalizacion y la clave primernombre + primerapellido.

Genera un indice JSON seguro y renombra los PDFs con hashes dentro de
frontend/public/api/constancias_data/<slug>/ (protegido por .htaccess).
"""

import argparse
import hashlib
import json
import re
import secrets
import shutil
import unicodedata
from datetime import datetime, timedelta
from pathlib import Path
from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parent.parent
DATA_ROOT = ROOT / "frontend" / "public" / "api" / "constancias_data"

PARTICULAS_COMPUESTAS = {"de", "del", "la", "las", "los", "y", "san", "santa", "mc", "mac", "van", "von"}
MARCADORES_SUFIJO_PDF = {"constancia", "certificado", "certificate", "diploma"}


def normalizar_texto(texto: str) -> str:
    """Elimina tildes, pasa a minusculas, reemplaza separadores por espacios y limpia espacios."""
    if not texto:
        return ""
    nfkd = unicodedata.normalize("NFKD", str(texto))
    sin_tildes = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    sin_tildes = sin_tildes.lower().replace("-", " ").replace("_", " ").replace(".", " ")
    limpio = re.sub(r"[^a-z0-9\s]", " ", sin_tildes)
    return re.sub(r"\s+", " ", limpio).strip()


def extraer_nombre_desde_pdf(stem: str, marcador_extra: str | None = None) -> str:
    """Extrae el nombre del participante desde nombres como 'carlos-mendoza-constancia-webinar-xxx'."""
    norm = normalizar_texto(stem)
    tokens = norm.split()
    marcadores = set(MARCADORES_SUFIJO_PDF)
    if marcador_extra:
        marcadores.add(normalizar_texto(marcador_extra))

    cortados = []
    for tok in tokens:
        if tok in marcadores:
            break
        cortados.append(tok)

    return " ".join(cortados) if cortados else norm


def agrupar_unidades_nombre(texto_normalizado: str) -> list[str]:
    """Agrupa particulas como 'de la cruz' en una sola unidad logica ('delacruz')."""
    tokens = texto_normalizado.split()
    unidades = []
    i = 0
    while i < len(tokens):
        if tokens[i] in PARTICULAS_COMPUESTAS and i + 1 < len(tokens):
            acumulado = tokens[i]
            i += 1
            while i < len(tokens) and tokens[i] in PARTICULAS_COMPUESTAS and i + 1 < len(tokens):
                acumulado += tokens[i]
                i += 1
            if i < len(tokens):
                acumulado += tokens[i]
            unidades.append(acumulado)
        else:
            unidades.append(tokens[i])
        i += 1
    return unidades


def generar_claves_candidatas(texto_normalizado: str) -> list[tuple[str, str]]:
    """
    Devuelve lista ordenada de (clave, motivo) para emparejar nombres:
    1) Nombre completo exacto normalizado
    2) primernombre + primerapellido considerando 2, 3, 4 o mas unidades logicas
    """
    unidades = agrupar_unidades_nombre(texto_normalizado)
    tokens = texto_normalizado.split()
    candidatas: list[tuple[str, str]] = []
    vistas: set[str] = set()

    def agregar(clave: str, motivo: str):
        if clave and clave not in vistas:
            vistas.add(clave)
            candidatas.append((clave, motivo))

    if not unidades:
        return candidatas

    # 1. Coincidencia completa
    agregar("_".join(unidades), "nombre_completo")

    # 2. Regla primernombre + primerapellido segun cantidad de unidades
    n = len(unidades)
    if n == 2:
        agregar(f"{unidades[0]}_{unidades[1]}", "primernombre+primerapellido")
    elif n == 3:
        # Puede ser 1 nombre + 2 apellidos (u0 + u1) o 2 nombres + 1 apellido (u0 + u2)
        agregar(f"{unidades[0]}_{unidades[1]}", "primernombre+primerapellido (3 palabras: 1N+2A)")
        agregar(f"{unidades[0]}_{unidades[2]}", "primernombre+primerapellido (3 palabras: 2N+1A)")
    elif n >= 4:
        # Estandar hispano: 2 nombres + 2 apellidos -> u0 + u2
        agregar(f"{unidades[0]}_{unidades[2]}", "primernombre+primerapellido (4+ palabras: u0+u2)")
        agregar(f"{unidades[0]}_{unidades[1]}", "primernombre+u1 (fallback)")
        agregar(f"{unidades[0]}_{unidades[3]}", "primernombre+u3 (fallback)")

    # 3. Fallback con tokens sin agrupar particulas
    if len(tokens) >= 2:
        for idx in range(1, min(len(tokens), 5)):
            agregar(f"{tokens[0]}_{tokens[idx]}", f"fallback_token_0_{idx}")

    return candidatas


def detectar_columnas(headers: list[str], col_nombre: str | None, col_correo: str | None) -> tuple[int, int]:
    """Localiza indices de columna de nombre completo y correo en el Excel."""
    norm_headers = [normalizar_texto(h) for h in headers]

    idx_nombre = None
    idx_correo = None

    if col_nombre:
        target = normalizar_texto(col_nombre)
        for i, h in enumerate(norm_headers):
            if h == target:
                idx_nombre = i
                break

    if col_correo:
        target = normalizar_texto(col_correo)
        for i, h in enumerate(norm_headers):
            if h == target:
                idx_correo = i
                break

    if idx_nombre is None:
        for i, h in enumerate(norm_headers):
            if any(k in h for k in ("nombre", "participante", "full name", "name", "apellidos")):
                idx_nombre = i
                break

    if idx_correo is None:
        for i, h in enumerate(norm_headers):
            if any(k in h for k in ("correo", "email", "mail", "e mail")):
                idx_correo = i
                break

    if idx_nombre is None or idx_correo is None:
        raise ValueError(f"No se pudieron detectar columnas requeridas. Encabezados hallados: {headers}")

    return idx_nombre, idx_correo


def asegurar_proteccion_htaccess():
    """Garantiza que constancias_data/ no sea accesible directamente desde el navegador."""
    DATA_ROOT.mkdir(parents=True, exist_ok=True)
    htaccess = DATA_ROOT / ".htaccess"
    htaccess.write_text("Require all denied\nDeny from all\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="Prepara indice seguro y PDFs para el portal de constancias.")
    parser.add_argument("--slug", required=True, help="Identificador URL del evento (ej. webinar-htlv-dic-2026)")
    parser.add_argument("--excel", required=True, help="Ruta al archivo .xlsx de participantes")
    parser.add_argument("--pdfs", required=True, help="Carpeta que contiene los PDFs individuales")
    parser.add_argument("--titulo-es", required=True, help="Titulo del evento en espanol")
    parser.add_argument("--titulo-en", default="", help="Titulo del evento en ingles (opcional)")
    parser.add_argument("--fecha-evento", required=True, help="Fecha legible del evento (ej. 2026-12-02)")
    parser.add_argument("--dias-vigencia", type=int, default=30, help="Dias de disponibilidad (por defecto 30)")
    parser.add_argument("--expira", default="", help="Fecha explicita de expiracion YYYY-MM-DD HH:MM:SS (sobrescribe dias)")
    parser.add_argument("--col-nombre", default="", help="Nombre exacto de columna de Nombre y Apellido")
    parser.add_argument("--col-correo", default="", help="Nombre exacto de columna de Correo")
    parser.add_argument("--marcador-pdf", default="", help="Palabra separadora del sufijo en PDF (ej. constancia)")
    args = parser.parse_args()

    excel_path = Path(args.excel).resolve()
    pdfs_dir = Path(args.pdfs).resolve()
    if not excel_path.exists():
        raise FileNotFoundError(f"No existe el Excel: {excel_path}")
    if not pdfs_dir.is_dir():
        raise FileNotFoundError(f"No existe la carpeta de PDFs: {pdfs_dir}")

    # Calcular fecha de expiracion (1 mes = 30 dias por defecto)
    ahora = datetime.now()
    if args.expira:
        expira_dt = datetime.strptime(args.expira, "%Y-%m-%d %H:%M:%S")
    else:
        expira_dt = ahora + timedelta(days=args.dias_vigencia)
    expira_str = expira_dt.strftime("%Y-%m-%d %H:%M:%S")

    # 1. Indexar todos los PDFs de la carpeta
    pdf_files = sorted(pdfs_dir.glob("*.pdf"))
    indice_pdfs_por_clave: dict[str, list[dict]] = {}
    todos_pdfs: dict[str, dict] = {}

    for pdf in pdf_files:
        nombre_extraido = extraer_nombre_desde_pdf(pdf.stem, args.marcador_pdf or None)
        claves = generar_claves_candidatas(nombre_extraido)
        info = {
            "path": pdf,
            "filename": pdf.name,
            "nombre_extraido": nombre_extraido,
            "claves": claves,
        }
        todos_pdfs[pdf.name] = info
        for clave, _ in claves:
            indice_pdfs_por_clave.setdefault(clave, []).append(info)

    # 2. Leer Excel
    wb = load_workbook(excel_path, data_only=True)
    ws = wb.active
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        raise ValueError("El Excel esta vacio.")

    headers = [str(c) if c is not None else "" for c in rows[0]]
    idx_nombre, idx_correo = detectar_columnas(headers, args.col_nombre or None, args.col_correo or None)

    asegurar_proteccion_htaccess()
    evento_dir = DATA_ROOT / args.slug
    evento_pdfs_dir = evento_dir / "pdfs"
    if evento_pdfs_dir.exists():
        shutil.rmtree(evento_pdfs_dir)
    evento_pdfs_dir.mkdir(parents=True, exist_ok=True)

    participantes_index: dict[str, dict] = {}
    pdfs_asignados: set[str] = set()
    emparejados = []
    sin_pdf = []
    colisiones = []

    for row_num, row in enumerate(rows[1:], start=2):
        raw_nombre = row[idx_nombre] if idx_nombre < len(row) else None
        raw_correo = row[idx_correo] if idx_correo < len(row) else None
        if not raw_nombre or not raw_correo:
            continue

        nombre_original = re.sub(r"\s+", " ", str(raw_nombre)).strip()
        correo_norm = str(raw_correo).strip().lower()
        nombre_norm = normalizar_texto(nombre_original)
        claves_excel = generar_claves_candidatas(nombre_norm)

        match_encontrado = None
        motivo_match = ""

        for clave, motivo in claves_excel:
            candidatos = indice_pdfs_por_clave.get(clave, [])
            disponibles = [c for c in candidatos if c["filename"] not in pdfs_asignados]
            if len(disponibles) == 1:
                match_encontrado = disponibles[0]
                motivo_match = f"{clave} ({motivo})"
                break
            elif len(disponibles) > 1:
                colisiones.append({
                    "fila": row_num,
                    "nombre": nombre_original,
                    "correo": correo_norm,
                    "clave": clave,
                    "pdfs": [d["filename"] for d in disponibles],
                })
                break

        if match_encontrado:
            pdfs_asignados.add(match_encontrado["filename"])
            # Nombre interno ofuscado con hash para que nadie pueda adivinar rutas
            digest = hashlib.sha256(f"{args.slug}:{correo_norm}:{secrets.token_hex(8)}".encode()).hexdigest()[:20]
            internal_pdf_name = f"const_{digest}.pdf"
            shutil.copy2(match_encontrado["path"], evento_pdfs_dir / internal_pdf_name)

            nombre_limpio_descarga = re.sub(r"[^A-Za-z0-9_-]", "_", normalizar_texto(nombre_original).title().replace(" ", "_"))
            participantes_index[correo_norm] = {
                "nombre": nombre_original,
                "correo": correo_norm,
                "pdf_interno": internal_pdf_name,
                "nombre_descarga": f"Constancia_RedHTLV_{nombre_limpio_descarga}.pdf",
                "pdf_origen": match_encontrado["filename"],
                "clave_match": motivo_match,
            }
            emparejados.append((nombre_original, correo_norm, match_encontrado["filename"], motivo_match))
        else:
            sin_pdf.append((row_num, nombre_original, correo_norm))

    pdfs_huerfanos = [name for name in todos_pdfs if name not in pdfs_asignados]

    # 3. Guardar indice.json protegido del evento
    evento_meta = {
        "slug": args.slug,
        "titulo_es": args.titulo_es,
        "titulo_en": args.titulo_en or args.titulo_es,
        "fecha_evento": args.fecha_evento,
        "creado_en": ahora.strftime("%Y-%m-%d %H:%M:%S"),
        "expira_en": expira_str,
    }

    indice_data = {
        "secret": secrets.token_hex(32),
        "evento": evento_meta,
        "participantes": participantes_index,
    }
    (evento_dir / "indice.json").write_text(json.dumps(indice_data, ensure_ascii=False, indent=2), encoding="utf-8")

    # 4. Actualizar catalogo global eventos.json
    eventos_file = DATA_ROOT / "eventos.json"
    if eventos_file.exists():
        eventos_list = json.loads(eventos_file.read_text(encoding="utf-8"))
    else:
        eventos_list = []

    eventos_list = [ev for ev in eventos_list if ev.get("slug") != args.slug]
    eventos_list.insert(0, evento_meta)
    eventos_file.write_text(json.dumps(eventos_list, ensure_ascii=False, indent=2), encoding="utf-8")

    # 5. Generar reporte de validacion
    lineas_reporte = [
        f"REPORTE DE CRUCE - EVENTO: {args.slug}",
        f"Fecha de generacion: {ahora.strftime('%Y-%m-%d %H:%M:%S')}",
        f"Vigencia hasta: {expira_str}",
        "-" * 65,
        f"Total emparejados: {len(emparejados)}",
        f"Registros Excel sin PDF: {len(sin_pdf)}",
        f"PDFs sin registro Excel (huerfanos): {len(pdfs_huerfanos)}",
        f"Colisiones (homonimos): {len(colisiones)}",
        "",
        "[EMPAREJADOS]",
    ]
    for nom, cor, pdf_n, mot in emparejados:
        lineas_reporte.append(f"  OK | {nom} <{cor}> -> {pdf_n} [{mot}]")

    if sin_pdf:
        lineas_reporte.append("\n[ALERTA: EXCEL SIN PDF]")
        for fila, nom, cor in sin_pdf:
            lineas_reporte.append(f"  FALTA PDF | Fila {fila}: {nom} <{cor}>")

    if pdfs_huerfanos:
        lineas_reporte.append("\n[ALERTA: PDFS HUERFANOS]")
        for p in pdfs_huerfanos:
            lineas_reporte.append(f"  SIN CORREO | {p}")

    if colisiones:
        lineas_reporte.append("\n[ALERTA: COLISIONES / HOMONIMOS]")
        for col in colisiones:
            lineas_reporte.append(f"  COLISION | Fila {col['fila']} ({col['nombre']}) clave={col['clave']} -> {col['pdfs']}")

    reporte_texto = "\n".join(lineas_reporte)
    (evento_dir / "reporte_cruce.txt").write_text(reporte_texto, encoding="utf-8")
    print(reporte_texto)


if __name__ == "__main__":
    main()
