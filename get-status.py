import ast
import csv
import json
import os
import re
import sqlite3
import sys
from pathlib import Path

IGNORED_DIRS = {
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    "venv",
    ".venv",
    "env",
    "dist",
    "build",
    ".next",
    ".nuxt",
    "coverage",
}

TEXT_EXTS = {
    ".py",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".html",
    ".htm",
    ".css",
    ".scss",
    ".json",
    ".yaml",
    ".yml",
    ".toml",
    ".ini",
    ".env",
    ".sql",
    ".md",
    ".txt",
    ".csv",
}

DATA_EXTS = {".json", ".csv", ".sql", ".db", ".sqlite", ".sqlite3"}

MAX_FILE_BYTES = 1_500_000  # 1.5 MB to avoid huge dumps
MAX_PREVIEW_LINES = 80


def choose_folder() -> Path:
    if len(sys.argv) > 1 and sys.argv[1].strip():
        raw_path = sys.argv[1].strip()
    else:
        raw_path = input("Ruta de la carpeta del proyecto / data [Enter = carpeta actual]: ").strip()
        if not raw_path:
            raw_path = "."

    target = Path(raw_path).expanduser().resolve()
    if not target.exists() or not target.is_dir():
        print(f"[ERROR] La carpeta no existe o no es un directorio: {target}")
        sys.exit(1)
    return target


def extract_python_symbols(content: str) -> dict:
    symbols = {"functions": [], "classes": [], "routes": []}
    for idx, line in enumerate(content.splitlines(), start=1):
        stripped = line.strip()
        if stripped.startswith("@") and ("route(" in stripped or ".get(" in stripped or ".post(" in stripped or ".put(" in stripped or ".delete(" in stripped):
            symbols["routes"].append({"line": idx, "code": stripped})

    try:
        tree = ast.parse(content)
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                symbols["functions"].append({"name": node.name, "line": node.lineno})
            elif isinstance(node, ast.ClassDef):
                symbols["classes"].append({"name": node.name, "line": node.lineno})
    except SyntaxError:
        pass
    return symbols


def extract_js_ts_html_markers(content: str) -> dict:
    markers = {"components_or_fns": [], "routes_or_endpoints": [], "ids_and_forms": []}
    patterns_sym = re.compile(
        r"^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_]+)|^\s*(?:export\s+)?const\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>",
        re.MULTILINE,
    )
    patterns_route = re.compile(
        r"""\b(?:app|router)\.(?:get|post|put|patch|delete|use)\s*\(\s*['"`]([^'"`]+)['"`]|fetch\s*\(\s*['"`]([^'"`]+)['"`]"""
    )
    patterns_id = re.compile(r"""\bid\s*=\s*['"`]([^'"`]+)['"`]|<form\b[^>]*>""", re.IGNORECASE)

    for idx, line in enumerate(content.splitlines(), start=1):
        m_sym = patterns_sym.search(line)
        if m_sym:
            name = m_sym.group(1) or m_sym.group(2)
            markers["components_or_fns"].append({"name": name, "line": idx})

        m_route = patterns_route.search(line)
        if m_route:
            endpoint = m_route.group(1) or m_route.group(2)
            markers["routes_or_endpoints"].append({"target": endpoint, "line": idx})

        m_id = patterns_id.search(line)
        if m_id:
            markers["ids_and_forms"].append({"detail": m_id.group(1) or "<form>", "line": idx})

    return markers


def inspect_data_file(path: Path) -> dict:
    ext = path.suffix.lower()
    info = {"type": ext}
    try:
        if ext == ".csv":
            with path.open("r", encoding="utf-8", errors="replace", newline="") as f:
                reader = csv.reader(f)
                headers = next(reader, [])
                row_count = sum(1 for _ in reader)
            info["columns"] = headers[:40]
            info["rows_approx"] = row_count
        elif ext == ".json":
            raw = path.read_text(encoding="utf-8", errors="replace")
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                info["json_shape"] = f"list[{len(parsed)}]"
                if parsed and isinstance(parsed[0], dict):
                    info["sample_keys"] = list(parsed[0].keys())[:30]
            elif isinstance(parsed, dict):
                info["json_shape"] = "dict"
                info["top_keys"] = list(parsed.keys())[:30]
        elif ext in {".db", ".sqlite", ".sqlite3"}:
            conn = sqlite3.connect(str(path))
            cur = conn.cursor()
            tables = cur.execute(
                "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
            ).fetchall()
            table_summary = {}
            for (t_name,) in tables:
                cnt = cur.execute(f'SELECT COUNT(*) FROM "{t_name}";').fetchone()[0]
                cols = [c[1] for c in cur.execute(f'PRAGMA table_info("{t_name}");').fetchall()]
                table_summary[t_name] = {"rows": cnt, "columns": cols}
            conn.close()
            info["tables"] = table_summary
        elif ext == ".sql":
            sql_text = path.read_text(encoding="utf-8", errors="replace")
            tables = re.findall(
                r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`\"']?([A-Za-z0-9_]+)[`\"']?",
                sql_text,
                flags=re.IGNORECASE,
            )
            info["create_tables"] = tables
    except Exception as exc:
        info["inspect_error"] = str(exc)
    return info


def scan_project(root: Path) -> dict:
    output_names = {"audit_proyecto.json", "audit_proyecto.txt"}
    files_report = []
    tree_lines = []

    for current_root, dirs, files in os.walk(root):
        dirs[:] = sorted([d for d in dirs if d not in IGNORED_DIRS and not d.startswith(".venv")])
        current_path = Path(current_root)
        rel_dir = current_path.relative_to(root)

        for fname in sorted(files):
            if fname in output_names:
                continue
            fpath = current_path / fname
            rel_file = fpath.relative_to(root).as_posix()
            ext = fpath.suffix.lower()
            size_bytes = fpath.stat().st_size

            entry = {
                "path": rel_file,
                "ext": ext or "[sin_ext]",
                "size_kb": round(size_bytes / 1024, 2),
                "lines": None,
            }

            if ext in DATA_EXTS:
                entry["data_summary"] = inspect_data_file(fpath)

            if ext in TEXT_EXTS and size_bytes <= MAX_FILE_BYTES:
                content = fpath.read_text(encoding="utf-8", errors="replace")
                lines = content.splitlines()
                entry["lines"] = len(lines)

                if ext == ".py":
                    entry["symbols"] = extract_python_symbols(content)
                elif ext in {".js", ".jsx", ".ts", ".tsx", ".html", ".htm"}:
                    entry["markers"] = extract_js_ts_html_markers(content)

                if len(lines) <= MAX_PREVIEW_LINES:
                    entry["content"] = content
                else:
                    entry["head_preview"] = "\n".join(lines[:40])
                    entry["tail_preview"] = "\n".join(lines[-20:])

            files_report.append(entry)
            tree_lines.append(f"{rel_file} ({entry['size_kb']} KB, {entry['lines'] or '?'} líneas)")

    return {
        "root_folder": str(root),
        "total_files": len(files_report),
        "tree": tree_lines,
        "files": files_report,
    }


def write_txt_report(report: dict, out_path: Path) -> None:
    lines = [
        f"AUDITORIA DE PROYECTO / DATA: {report['root_folder']}",
        f"Total de archivos analizados: {report['total_files']}",
        "=" * 70,
        "ARBOL DE ARCHIVOS:",
    ]
    lines.extend(f"  - {item}" for item in report["tree"])
    lines.append("=" * 70)
    lines.append("DETALLE POR ARCHIVO (UBICACION PARA EDICION):")

    for f in report["files"]:
        lines.append(f"\nArchivo: {f['path']} | Líneas: {f['lines'] or 'N/A'} | Tamaño: {f['size_kb']} KB")
        if "data_summary" in f:
            lines.append(f"  Data: {json.dumps(f['data_summary'], ensure_ascii=False)}")
        if "symbols" in f:
            for r in f["symbols"].get("routes", []):
                lines.append(f"  [Línea {r['line']}] Ruta: {r['code']}")
            for c in f["symbols"].get("classes", []):
                lines.append(f"  [Línea {c['line']}] Clase: {c['name']}")
            for fn in f["symbols"].get("functions", []):
                lines.append(f"  [Línea {fn['line']}] Función: {fn['name']}()")
        if "markers" in f:
            for rt in f["markers"].get("routes_or_endpoints", []):
                lines.append(f"  [Línea {rt['line']}] Endpoint/Fetch: {rt['target']}")
            for comp in f["markers"].get("components_or_fns", []):
                lines.append(f"  [Línea {comp['line']}] Componente/Fn: {comp['name']}")
            for elem in f["markers"].get("ids_and_forms", []):
                lines.append(f"  [Línea {elem['line']}] UI/ID: {elem['detail']}")

    out_path.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    target_folder = choose_folder()
    report = scan_project(target_folder)

    json_out = target_folder / "audit_proyecto.json"
    txt_out = target_folder / "audit_proyecto.txt"

    json_out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    write_txt_report(report, txt_out)

    print(f"[OK] Analizados {report['total_files']} archivos en: {target_folder}")
    print(f"[OK] JSON generado: {json_out}")
    print(f"[OK] TXT generado:  {txt_out}")


if __name__ == "__main__":
    main()