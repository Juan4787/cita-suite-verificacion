#!/usr/bin/env python3
"""Herramienta de ensayo, importación reversible y deshacer para planillas mensuales (.xlsx).

Uso:
  # 1. Ensayo (sólo lectura, cero escrituras en base; genera informes privados .md y .json)
  python3 scripts/importar-planilla.py ensayo \
    --archivo ruta/a/planilla.xlsx \
    --desde 2026-12-07 \
    --salida-md ruta/privada/informe.md \
    --salida-json ruta/privada/informe.json \
    [--consultorio <business_id> --verificar-superposiciones-bd]

  # 2. Aplicar (requiere confirmación explícita; ejecuta todo en 1 transacción marcada)
  python3 scripts/importar-planilla.py aplicar \
    --archivo ruta/a/planilla.xlsx \
    --desde 2026-12-07 \
    --consultorio <business_id> \
    --etiqueta "Carga inicial" \
    --confirmar-aplicar \
    [--leyenda-confirmada] \
    [--omitir-rechazados]

  # 3. Deshacer un lote completo (atómico e idempotente vía private.undo_spreadsheet_import_batch)
  python3 scripts/importar-planilla.py deshacer --lote <batch_uuid>

Seguridad y privacidad:
  - Lee siempre .xlsx con formato y colores mediante openpyxl (nunca CSV).
  - Ningún dato real de pacientes se guarda en el repositorio ni se escribe en stdout en modo ensayo.
  - En aplicar:
      * Crea pacientes nuevos con origin='import' y con su correo en el INSERT (nunca UPDATE).
      * Crea turnos activos desde --desde con source='import' (0 comprobantes de alta, 0 señas impagas).
      * Registra señas pagadas explícitas y bloqueos rojos (availability_exceptions type='blocked').
      * Verifica antes del COMMIT que se crearon 0 entregas de correo y 0 señas pendientes para el lote.
"""

from __future__ import annotations

import argparse
import calendar
import collections
import dataclasses
import datetime
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
import uuid
from pathlib import Path
from typing import Any

import openpyxl

TZ_OFFSET_AR = datetime.timezone(datetime.timedelta(hours=-3))
TZ_NAME_DEFAULT = "America/Argentina/Buenos_Aires"

SPANISH_MONTHS: dict[str, int] = {
    "ENERO": 1,
    "FEBRERO": 2,
    "MARZO": 3,
    "ABRIL": 4,
    "MAYO": 5,
    "JUNIO": 6,
    "JULIO": 7,
    "AGOSTO": 8,
    "SEPTIEMBRE": 9,
    "SETIEMBRE": 9,
    "OCTUBRE": 10,
    "NOVIEMBRE": 11,
    "DICIEMBRE": 12,
}

WEEKDAY_NAMES: dict[str, int] = {
    "LUNES": 0,
    "MARTES": 1,
    "MIERCOLES": 2,
    "JUEVES": 3,
    "VIERNES": 4,
    "SABADO": 5,
    "DOMINGO": 6,
}

WEEKDAY_ES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]

# Colores conocidos de la leyenda deducida (normalizados en 8 hex AARRGGBB mayúsculas)
COLOR_RED = "FFFF0000"
COLOR_GREEN = "FF00FF00"
COLOR_YELLOW = "FFFFFF00"
COLOR_ONLINE_SLOT_BLUE = "FFA4C2F4"

# Colores puramente de diseño / encabezados / grilla de horas
DESIGN_COLORS = {
    "00000000",
    "FFFFFFFF",
    "FFF4CCCC",
    "FFE6B8AF",
    "FFEAD1DC",
    "FFFF9900",
    "FFA4C2F4",
    "FFC9DAF8",
    "FFCFE2F3",
    "FF434343",
    "FF666666",
    "FFF3F3F3",
}

# Colores semánticos de meses futuros cuya confirmación escrita está pendiente
UNCONFIRMED_SEMANTIC_COLORS = {
    "FFB6D7A8": "verde claro (baja seguridad: posible variante de verde)",
    "FFF9CB9C": "naranja claro (sin significado confirmado)",
    "FF9900FF": "violeta oscuro (sin significado confirmado en meses futuros)",
    "FFB4A7D6": "violeta claro (posible online; confirmar en meses futuros)",
    "FFA2C4C9": "gris azulado (sin significado confirmado)",
    "FFD0E0E3": "celeste grisáceo (sin significado confirmado)",
    "FF9FC5E8": "celeste (sin significado confirmado en meses futuros)",
    "FFEA9999": "rojo claro / rosado (sin significado confirmado)",
    "FFCC0000": "rojo oscuro (sin significado confirmado)",
    "FFFF00FF": "magenta (sin significado confirmado en meses futuros)",
    "FF00FFFF": "celeste brillante (sin significado confirmado en meses futuros)",
    "FF93C47D": "verde medio (sin significado confirmado)",
    "FFD9EAD3": "verde muy claro (sin significado confirmado)",
    "FFFFE599": "amarillo claro (sin significado confirmado)",
    "FFFFF2CC": "crema (sin significado confirmado)",
    "FFFCE5CD": "durazno (sin significado confirmado)",
}

# Palabras no-paciente que pueden aparecer en la columna de nombre (avisos de cierre, feriados, etc.)
NON_PATIENT_MARKERS = (
    "FERIADO",
    "VACACIONES",
    "NO ATIENDE",
    "NO DAR TURNOS",
    "NO DAR TURNO",
    "SIN TURNOS",
    "NO HAY TURNOS",
    "CERRADO",
    "CONGRESO",
    "CURSO",
    "VIAJE",
    "LICENCIA",
    "LIBRE",
    "DISPONIBLE",
    "BLOQUEADO",
    "RESERVADO DRA",
    "SOBRETURNO",
    "NO TRABAJA",
    "ATENCION",
    "VALOR CONSULTA",
    "REPROGRAMAR",
)

CANCEL_KEYWORDS = (
    "CANCEL",
    "ANULAD",
    "SUSPEND",
    "NO VIENE",
    "NO ASIST",
    "AUSENT",
    "BAJA",
    "DESIST",
    "NO CONFIRMO",
    "NO CONFIRMÓ",
)

ONLINE_KEYWORDS = ("ONLINE", "VIRTUAL", "MEET", "ZOOM", "VIDEOLLAMADA", "VIDEO")
FIRST_VISIT_KEYWORDS = ("PRIMERA VEZ", "1RA VEZ", "1ERA VEZ", "1° VEZ", "PRIMERA CONSULTA", "1RA CONSULTA", "1° CONSULTA", "NUEVA", "NUEVO", "1RA", "PV")
FOLLOWUP_KEYWORDS = ("CONTROL", "SEGUIMIENTO", "SEGUNDA", "2DA", "EVOLUCION", "EVOLUCIÓN")
PAID_KEYWORDS = ("PAGADO", "PAGADA", "PAGO", "PAGÓ", "SEÑADO", "SEÑADA", "SENADO", "SEÑÓ", "SENO", "SEÑA OK", "SENA OK", "ABONO", "ABONÓ", "TRANSFIRIO", "TRANSFIRIÓ", "TRANSF OK")

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?:\+?54\s*9?\s*)?(?:0?\d{2,4}[\s.\-]*)?(?:15[\s.\-]*)?\d{3,4}[\s.\-]?\d{3,4}")
MONEY_RE = re.compile(r"^\s*\$?\s*\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?\s*$|^\s*\$?\s*\d{4,7}\s*$")

# Ventanas públicas configuradas (horarios locales por weekday 0=lun..6=dom)
DEFAULT_PUBLIC_GRID: dict[int, list[tuple[int, int]]] = {
    0: [(8, 0), (9, 0), (10, 30), (11, 30)],  # Lunes
    1: [(8, 0), (9, 0), (10, 30), (11, 30)],  # Martes
    2: [(13, 0), (14, 0), (15, 0), (16, 30)],  # Miércoles (16:30 online)
    3: [(14, 0), (15, 0), (16, 0), (17, 0), (18, 0), (19, 0)],  # Jueves
    4: [],  # Viernes (a demanda)
    5: [],
    6: [],
}


def strip_accents(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch))


def norm_upper(text: str) -> str:
    return re.sub(r"\s+", " ", strip_accents(text).strip().upper())


def norm_name_key(name: str) -> str:
    cleaned = strip_accents(name).lower()
    cleaned = re.sub(r"[^a-z\s]", " ", cleaned)
    tokens = [t for t in cleaned.split() if len(t) > 0]
    return " ".join(tokens)


def cell_to_text(val: Any) -> str:
    if val is None:
        return ""
    if isinstance(val, float) and val.is_integer():
        return str(int(val))
    return str(val).strip()


def normalize_phone_ar(raw: str | None) -> tuple[str | None, str | None]:
    """Devuelve (phone_raw, phone_e164) si hay al menos 8 dígitos plausibles."""
    if not raw:
        return None, None
    s = str(raw).strip()
    # Buscar secuencias telefónicas (evitando confundir montos tipo $40000 o fechas 12/05/2026)
    candidates = re.findall(r"(?:\+?\d[\d\s.\-()]{7,18}\d)", s)
    for cand in candidates:
        if "/" in cand or "$" in cand:
            continue
        digits = re.sub(r"\D", "", cand)
        if len(digits) < 8 or len(digits) > 15:
            continue
        # Evitar números redondos tipo 40000 o DNI exacto sin prefijo cuando viene marcado como DNI
        if len(digits) == 8 and digits.startswith(("1", "2", "3", "4", "5")) and "DNI" in s.upper():
            continue
        # Normalizar a E.164 argentino cuando aplica
        if digits.startswith("549") and len(digits) >= 12:
            return cand.strip(), f"+{digits}"
        if digits.startswith("54") and len(digits) >= 12:
            rest = digits[2:]
            if not rest.startswith("9"):
                return cand.strip(), f"+549{rest}"
            return cand.strip(), f"+{digits}"
        d = digits.lstrip("0")
        # Quitar "15" tras característica si es 10-12 dígitos (ej. 342 15 5123456 -> 3425123456)
        if len(d) in (11, 12):
            m15 = re.match(r"^(\d{2,4})15(\d{6,8})$", d)
            if m15:
                d = m15.group(1) + m15.group(2)
        if len(d) == 10:
            return cand.strip(), f"+549{d}"
        if len(d) == 8:
            # Teléfono local sin característica: conservar crudo, no fabricar característica
            return cand.strip(), None
        if len(d) >= 11:
            return cand.strip(), f"+{d}"
    return None, None


def get_fill_rgb(cell: Any) -> str | None:
    fill = cell.fill
    if not fill or fill.fill_type != "solid":
        return None
    fg = fill.start_color
    if not fg:
        return None
    if fg.type == "rgb" and fg.rgb:
        rgb = str(fg.rgb).upper()
        if len(rgb) == 6:
            rgb = "FF" + rgb
        if rgb in ("00000000", "FFFFFFFF"):
            return None
        return rgb
    return None


def parse_sheet_month(sheet_name: str) -> tuple[int, int] | None:
    u = norm_upper(sheet_name)
    m = re.match(r"^([A-Z]+)\s+(\d{2,4})$", u)
    if not m:
        return None
    mon = SPANISH_MONTHS.get(m.group(1))
    if not mon:
        return None
    yr = int(m.group(2))
    if yr < 100:
        yr += 2000
    return yr, mon


def parse_time_cell(val: Any) -> tuple[datetime.time | None, str | None]:
    """Devuelve (hora, texto_extra_en_celda_hora)."""
    if val is None:
        return None, None
    if isinstance(val, datetime.time):
        return datetime.time(val.hour, val.minute), None
    if isinstance(val, datetime.datetime):
        return datetime.time(val.hour, val.minute), None
    if isinstance(val, (int, float)):
        if 7 <= val <= 22:
            h = int(val)
            frac = val - h
            mins = 30 if abs(frac - 0.5) < 0.06 or abs(frac - 0.3) < 0.04 else int(round(frac * 60))
            if 0 <= mins < 60:
                return datetime.time(h, mins), None
        return None, None
    s = str(val).strip()
    if not s:
        return None, None
    # Formato "HH:MM" / "HH.MM" / "HH hs" / "HH:MM hs ..."
    m = re.match(r"^(\d{1,2})\s*[:.]\s*(\d{2})\s*(?:hs?\.?)?(?:\s+(.*))?$", s, re.I)
    if m:
        h, mi = int(m.group(1)), int(m.group(2))
        if 7 <= h <= 22 and 0 <= mi < 60:
            extra = m.group(3).strip() if m.group(3) else None
            return datetime.time(h, mi), extra
    m2 = re.match(r"^(\d{1,2})\s*hs?\.?(?:\s+(.*))?$", s, re.I)
    if m2:
        h = int(m2.group(1))
        if 7 <= h <= 22:
            extra = m2.group(2).strip() if m2.group(2) else None
            return datetime.time(h, 0), extra
    m3 = re.match(r"^(\d{1,2})$", s)
    if m3:
        h = int(m3.group(1))
        if 7 <= h <= 22:
            return datetime.time(h, 0), None
    return None, None


def parse_day_number(val: Any) -> tuple[int | None, str | None]:
    if val is None:
        return None, None
    if isinstance(val, (int, float)):
        d = int(val)
        if 1 <= d <= 31:
            return d, None
        return None, None
    s = str(val).strip()
    if not s:
        return None, None
    m = re.match(r"^(?:(?:LUNES|MARTES|MIERCOLES|MIÉRCOLES|JUEVES|VIERNES|SABADO|SÁBADO)\s+)?(\d{1,2})(?:\b(.*))?$", s, re.I)
    if m:
        d = int(m.group(1))
        if 1 <= d <= 31:
            note = m.group(2).strip(" -.:/") if m.group(2) else None
            return d, note or None
    return None, s


def detect_weekday_from_banner(ws: Any, hora_row: int, cols: list[int]) -> tuple[int | None, str]:
    texts = []
    for r in range(max(1, hora_row - 2), hora_row):
        for c in (1, 2, cols[0]):
            v = ws.cell(r, c).value
            if isinstance(v, str) and v.strip():
                texts.append(v.strip())
    joined = " ".join(texts)
    u = norm_upper(joined)
    for wname, wnum in WEEKDAY_NAMES.items():
        if re.search(rf"\b{wname}\b", u):
            return wnum, joined
    return None, joined


def col_letter(col_idx: int) -> str:
    return openpyxl.utils.get_column_letter(col_idx)


def cell_ref(sheet: str, row: int, col: int) -> str:
    return f"{sheet}!{col_letter(col)}{row}"


def extract_clean_patient_name(raw_name: str) -> tuple[str, list[str]]:
    """Separa el nombre del paciente de anotaciones incrustadas (teléfono, mail, paréntesis, online, etc.)."""
    notes: list[str] = []
    s = re.sub(r"\s+", " ", raw_name).strip()

    # Extraer emails
    for em in EMAIL_RE.findall(s):
        notes.append(f"email:{em}")
    s = EMAIL_RE.sub(" ", s)

    # Extraer anotaciones entre paréntesis
    for par in re.findall(r"\(([^)]+)\)", s):
        if par.strip():
            notes.append(par.strip())
    s = re.sub(r"\([^)]*\)", " ", s)

    # Extraer teléfonos embebidos en el nombre
    ph_raw, _ = normalize_phone_ar(s)
    if ph_raw:
        notes.append(f"tel:{ph_raw}")
        s = s.replace(ph_raw, " ")

    # Separar sufijos con guión o barra si parecen anotación operativa
    parts = re.split(r"\s*[-–/]\s*", s, maxsplit=1)
    if len(parts) == 2:
        right_u = norm_upper(parts[1])
        if any(
            k in right_u
            for k in (
                "ONLINE",
                "VIRTUAL",
                "PRESENCIAL",
                "CONTROL",
                "PRIMERA",
                "1RA",
                "SEÑA",
                "SENA",
                "PAGO",
                "PAGADO",
                "PARTICULAR",
                "OSDE",
                "IAPOS",
                "SWISS",
                "GALENO",
                "SANCOR",
                "OMINT",
                "MEDIFE",
                "JERARQUICOS",
                "AMUR",
                "CONFIRMO",
                "CONFIRMADO",
                "ORDEN",
                "ADELANTAR",
                "CAMBIO",
            )
        ):
            s = parts[0]
            notes.append(parts[1].strip())

    # Quitar palabras clave puramente operativas al final del nombre
    for pat in (
        r"\b(?:ONLINE|VIRTUAL|PRESENCIAL|CONFIRMADO|CONFIRMADA|CONFIRMO|CONFIRMÓ|PAGADO|PAGADA|SEÑADO|SEÑADA|PRIMERA\s+VEZ|1RA\s+VEZ|CONTROL|PARTICULAR)\b",
    ):
        found = re.findall(pat, s, flags=re.I)
        if found:
            notes.extend(f.strip() for f in found)
            s = re.sub(pat, " ", s, flags=re.I)

    s = re.sub(r"[\s,;:.]+$", "", re.sub(r"^[\s,;:.]+", "", re.sub(r"\s+", " ", s)))
    # Normalizar capitalización legible si todo está en mayúsculas o minúsculas
    if s and (s.isupper() or s.islower()):
        s = " ".join(w.capitalize() for w in s.split())
    return s, notes


def looks_like_non_patient(text: str) -> bool:
    u = norm_upper(text)
    if not u or len(u) < 2:
        return True
    if re.match(r"^[\d\s$.,/\-:]+$", u):
        return True
    for marker in NON_PATIENT_MARKERS:
        if marker in u:
            return True
    return False


@dataclasses.dataclass
class ParsedRow:
    row_id: str
    sheet: str
    row: int
    col_hora: int
    cell_name_ref: str
    date: datetime.date | None
    date_inferred: bool
    time: datetime.time | None
    raw_name: str
    clean_name: str
    name_key: str
    insurance: str | None
    phone_raw: str | None
    phone_e164: str | None
    email: str | None
    deposit_col_text: str | None
    balance_col_text: str | None
    extra_notes: list[str]
    row_colors: dict[str, str]  # role -> rgb
    name_color: str | None
    deposit_color: str | None
    band_banner: str
    day_header_note: str | None
    modality: str  # 'in_person' | 'video'
    modality_source: str  # 'text' | 'banner' | 'slot_1630_wed' | 'default'
    service_kind: str  # 'first' | 'followup'
    service_kind_explicit: bool
    paid_by_text: bool
    paid_by_green: bool
    cancelled: bool
    cancel_reason: str | None
    unconfirmed_colors: list[tuple[str, str, str]]  # (cell_ref, rgb, description)
    classification: str = ""  # 'importar' | 'salteado' | 'rechazado'
    classification_reason: str = ""
    warnings: list[str] = dataclasses.field(default_factory=list)


@dataclasses.dataclass
class RedBlock:
    sheet: str
    date: datetime.date
    starts_time: datetime.time
    ends_time: datetime.time
    cells: list[str]
    reason: str


@dataclasses.dataclass
class CanonicalPatient:
    canonical_id: str
    full_name: str
    name_key: str
    phone_raw: str | None
    phone_e164: str | None
    email: str | None
    insurance: str | None
    notes: list[str]
    appearances: int
    first_seen_date: datetime.date | None
    last_seen_date: datetime.date | None
    has_past_appearance: bool
    has_future_appearance: bool
    aliases_merged: list[dict[str, str]]  # {"raw_name":..., "reason":..., "ref":...}


def parse_workbook(
    xlsx_path: Path,
    cutoff_date: datetime.date,
    leyenda_confirmada: bool = False,
) -> dict[str, Any]:
    raw_bytes = xlsx_path.read_bytes()
    file_sha256 = hashlib.sha256(raw_bytes).hexdigest()
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)

    all_rows: list[ParsedRow] = []
    red_slots_raw: list[tuple[str, datetime.date, datetime.time, str]] = []
    red_text_cells: list[dict[str, Any]] = []
    unconfirmed_color_cells: list[dict[str, Any]] = []
    sheets_summary: list[dict[str, Any]] = []

    row_seq = 0

    for sheet_name in wb.sheetnames:
        ym = parse_sheet_month(sheet_name)
        if not ym:
            continue
        year, month = ym
        ws = wb[sheet_name]
        max_r = min(ws.max_row, 80)
        max_c = ws.max_column

        # Encontrar todas las bandas horizontales buscando filas con al menos una celda "HORA"
        hora_bands: list[tuple[int, list[int]]] = []
        for r in range(1, max_r + 1):
            cols = [
                c
                for c in range(1, max_c + 1)
                if isinstance(ws.cell(r, c).value, str)
                and norm_upper(ws.cell(r, c).value).startswith("HORA")
            ]
            if cols:
                hora_bands.append((r, cols))

        sheet_rows_found = 0
        for b_idx, (hr, cols) in enumerate(hora_bands):
            next_band_top = hora_bands[b_idx + 1][0] - 2 if b_idx + 1 < len(hora_bands) else max_r + 1
            band_wd, band_banner = detect_weekday_from_banner(ws, hr, cols)
            band_banner_u = norm_upper(band_banner)
            banner_is_online = any(k in band_banner_u for k in ONLINE_KEYWORDS)

            # Resolver fechas de cada bloque en esta banda
            block_dates: list[tuple[int, int, datetime.date | None, bool, str | None]] = []
            # Primero extraer días explícitos
            parsed_days: list[tuple[int, int, int | None, str | None]] = []
            for ci, c_start in enumerate(cols):
                c_end = cols[ci + 1] - 1 if ci + 1 < len(cols) else min(max_c, c_start + 4)
                day_val = ws.cell(hr - 1, c_start).value if hr >= 2 else None
                # Algunos encabezados (p.ej. FEBRERO 26 R06) ponen "LUNES 02" en la propia fila de HORA+1
                dnum, dnote = parse_day_number(day_val)
                if dnum is None:
                    alt_val = ws.cell(hr, c_start + 1).value if c_start + 1 <= max_c else None
                    if isinstance(alt_val, str) and any(w in norm_upper(alt_val) for w in WEEKDAY_NAMES):
                        dnum, dnote = parse_day_number(alt_val)
                parsed_days.append((c_start, c_end, dnum, dnote))

            # Construir objetos date validando mes y día de semana (detectando carryover de mes anterior)
            max_day_in_month = calendar.monthrange(year, month)[1]
            resolved_dates: list[tuple[datetime.date | None, bool]] = []
            for idx_b, (c_start, c_end, dnum, dnote) in enumerate(parsed_days):
                dt: datetime.date | None = None
                if dnum is not None:
                    if dnum <= max_day_in_month:
                        cand = datetime.date(year, month, dnum)
                        if band_wd is None or cand.weekday() == band_wd:
                            dt = cand
                        elif idx_b == 0 and dnum >= 25:
                            # Carryover del mes anterior (ej. 31 dic en pestaña ENERO 26)
                            prev_y = year - 1 if month == 1 else year
                            prev_m = 12 if month == 1 else month - 1
                            if dnum <= calendar.monthrange(prev_y, prev_m)[1]:
                                cand_prev = datetime.date(prev_y, prev_m, dnum)
                                if cand_prev.weekday() == band_wd:
                                    dt = cand_prev
                        else:
                            dt = cand
                resolved_dates.append((dt, False))

            # Inferir huecos +7 días sólo cuando haya al menos un ancla en la misma banda (ej. MAYO 27)
            anchors = [(i, dt) for i, (dt, _) in enumerate(resolved_dates) if dt is not None]
            if anchors:
                anchor_i, anchor_dt = anchors[0]
                for i in range(len(resolved_dates)):
                    if resolved_dates[i][0] is None:
                        inferred = anchor_dt + datetime.timedelta(days=7 * (i - anchor_i))
                        if inferred.year == year and inferred.month == month:
                            resolved_dates[i] = (inferred, True)

            for idx_b, (c_start, c_end, _dnum, dnote) in enumerate(parsed_days):
                dt, dt_inferred = resolved_dates[idx_b]
                block_dates.append((c_start, c_end, dt, dt_inferred, dnote))

            # Identificar el mapa de columnas de cada bloque desde los rótulos de la fila `hr`
            for c_start, c_end, blk_date, blk_date_inferred, dnote in block_dates:
                col_roles: dict[int, str] = {c_start: "hora"}
                for cc in range(c_start + 1, c_end + 1):
                    hv = ws.cell(hr, cc).value
                    hu = norm_upper(str(hv)) if hv is not None else ""
                    offset = cc - c_start
                    if "NOMBRE" in hu or "APELLIDO" in hu or "PAPELLIDO" in hu or offset == 1:
                        col_roles[cc] = "nombre"
                    elif "OBRA" in hu or "O SOCIAL" in hu or "O.S" in hu or offset == 2:
                        col_roles[cc] = "obra_social"
                    elif "SEÑA" in hu or "SENA" in hu:
                        col_roles[cc] = "sena"
                    elif "SALDO" in hu:
                        col_roles[cc] = "saldo"
                    elif "TEL" in hu or "CEL" in hu:
                        col_roles[cc] = "telefono"
                    elif offset == 3:
                        col_roles[cc] = "col3_extra"
                    else:
                        col_roles[cc] = "col4_extra"

                day_header_red = (hr >= 2 and get_fill_rgb(ws.cell(hr - 1, c_start)) == COLOR_RED)

                # Recorrer filas de turnos dentro del bloque
                for rr in range(hr + 1, next_band_top):
                    # Detener si aparece un banner de otro día en col_start o col 2
                    t_raw = ws.cell(rr, c_start).value
                    if isinstance(t_raw, str) and any(
                        re.search(rf"\b{w}\b", norm_upper(t_raw)) for w in WEEKDAY_NAMES
                    ):
                        break

                    parsed_time, time_extra = parse_time_cell(t_raw)
                    hora_rgb = get_fill_rgb(ws.cell(rr, c_start))

                    # Leer todas las celdas de datos del bloque (c_start+1 .. c_end)
                    vals: dict[str, str] = {}
                    colors: dict[str, str] = {}
                    has_any_text = bool(time_extra)
                    any_red_data = False
                    red_has_text = False
                    unconfirmed_in_row: list[tuple[str, str, str]] = []

                    for cc in range(c_start + 1, c_end + 1):
                        role = col_roles.get(cc, f"col{cc - c_start}")
                        cell = ws.cell(rr, cc)
                        val = cell.value
                        txt = cell_to_text(val)
                        if txt:
                            vals[role] = txt
                            has_any_text = True
                        rgb = get_fill_rgb(cell)
                        if rgb:
                            colors[role] = rgb
                            if rgb == COLOR_RED:
                                any_red_data = True
                                if txt:
                                    red_has_text = True
                            elif rgb in UNCONFIRMED_SEMANTIC_COLORS and blk_date and blk_date >= cutoff_date:
                                unconfirmed_in_row.append(
                                    (cell_ref(sheet_name, rr, cc), rgb, UNCONFIRMED_SEMANTIC_COLORS[rgb])
                                )

                    # También revisar color sin confirmar en la celda de hora para fechas futuras
                    if hora_rgb and hora_rgb in UNCONFIRMED_SEMANTIC_COLORS and blk_date and blk_date >= cutoff_date:
                        unconfirmed_in_row.append(
                            (cell_ref(sheet_name, rr, c_start), hora_rgb, UNCONFIRMED_SEMANTIC_COLORS[hora_rgb])
                        )

                    # Caso A: fila vacía marcada en rojo (bloqueo de agenda)
                    if not has_any_text:
                        if (any_red_data or day_header_red) and blk_date and blk_date >= cutoff_date and parsed_time is not None:
                            red_slots_raw.append(
                                (sheet_name, blk_date, parsed_time, cell_ref(sheet_name, rr, c_start + 1))
                            )
                        continue

                    # Caso B: fila con texto — puede ser turno real, nota suelta o celda roja con texto
                    raw_name = vals.get("nombre", "")
                    if not raw_name and time_extra:
                        raw_name = time_extra

                    # Si no hay texto en columna nombre ni hora válida, pero hay texto en otra celda:
                    # ignorar filas puramente de resumen de valor/totales si no tienen hora ni nombre
                    if not raw_name and parsed_time is None:
                        continue

                    # Si la fila tiene texto en rojo en meses futuros, reportarla siempre aparte
                    if any_red_data and red_has_text and blk_date and blk_date >= cutoff_date:
                        red_text_cells.append(
                            {
                                "ref": cell_ref(sheet_name, rr, c_start + 1),
                                "sheet": sheet_name,
                                "date": blk_date.isoformat(),
                                "time": parsed_time.strftime("%H:%M") if parsed_time else None,
                                "text": " | ".join(v for v in vals.values() if v),
                            }
                        )

                    # Si no hay nombre en la columna nombre pero sí hay texto en otras columnas en fecha futura con rojo o texto
                    if not raw_name:
                        if any_red_data and blk_date and blk_date >= cutoff_date and parsed_time is not None:
                            # Texto en otra columna pero celda roja -> ya quedó en red_text_cells; registrar como rechazado
                            raw_name = " | ".join(vals.values())
                        else:
                            # Fila con sólo una nota en otra columna sin paciente: no es turno
                            continue

                    # Filtrar textos puramente de feriado/cierre/encabezado (si fecha >= cutoff y rojo, generar bloqueo si tiene hora)
                    if looks_like_non_patient(raw_name):
                        if blk_date and blk_date >= cutoff_date and parsed_time is not None:
                            if any_red_data or any(k in norm_upper(raw_name) for k in ("FERIADO", "VACACIONES", "NO ATIENDE", "NO DAR TURNO", "SIN TURNO", "CERRADO", "BLOQUEADO")):
                                red_slots_raw.append(
                                    (sheet_name, blk_date, parsed_time, cell_ref(sheet_name, rr, c_start + 1))
                                )
                        continue

                    # Combinar todo el texto de la fila para detectar señales (tel, mail, modalidad, pago, cancelación)
                    all_row_texts = [raw_name] + [v for k, v in vals.items() if k != "nombre"]
                    if time_extra and time_extra != raw_name:
                        all_row_texts.append(time_extra)
                    combined_text = " | ".join(all_row_texts)
                    combined_u = norm_upper(combined_text)

                    clean_name, name_inline_notes = extract_clean_patient_name(raw_name)
                    if not clean_name or looks_like_non_patient(clean_name):
                        continue

                    # Extraer teléfono y correo desde cualquier celda de la fila
                    phone_raw: str | None = None
                    phone_e164: str | None = None
                    for field_key in ("telefono", "col3_extra", "col4_extra", "obra_social", "nombre", "sena", "saldo"):
                        txt = vals.get(field_key, "")
                        if txt:
                            pr, pe = normalize_phone_ar(txt)
                            if pe or (pr and not phone_raw):
                                phone_raw, phone_e164 = pr, pe
                                if pe:
                                    break

                    email_match = EMAIL_RE.search(combined_text)
                    email = email_match.group(0).lower() if email_match else None

                    # Obra social
                    insurance_raw = vals.get("obra_social")
                    insurance = None
                    if insurance_raw:
                        # Evitar guardar un teléfono o palabra puramente de estado como obra social
                        ins_u = norm_upper(insurance_raw)
                        if not re.match(r"^[\d\s.\-+()]+$", ins_u):
                            insurance = insurance_raw.strip()

                    # Modalidad (presencial vs online/video)
                    if any(k in combined_u for k in ONLINE_KEYWORDS):
                        modality = "video"
                        modality_source = "text"
                    elif banner_is_online:
                        modality = "video"
                        modality_source = "banner"
                    elif blk_date and blk_date.weekday() == 2 and parsed_time == datetime.time(16, 30):
                        modality = "video"
                        modality_source = "slot_1630_wed"
                    elif hora_rgb == COLOR_ONLINE_SLOT_BLUE and blk_date and blk_date.weekday() == 2:
                        modality = "video"
                        modality_source = "slot_1630_wed"
                    else:
                        modality = "in_person"
                        modality_source = "default"

                    # Tipo de consulta (primera vs seguimiento)
                    if any(k in combined_u for k in FIRST_VISIT_KEYWORDS):
                        service_kind = "first"
                        service_kind_explicit = True
                    elif any(k in combined_u for k in FOLLOWUP_KEYWORDS):
                        service_kind = "followup"
                        service_kind_explicit = True
                    else:
                        service_kind = "followup"  # Se refina luego según historial del paciente
                        service_kind_explicit = False

                    # Cancelación por texto
                    cancelled = any(k in combined_u for k in CANCEL_KEYWORDS)
                    cancel_reason = "Texto indica cancelación/ausencia" if cancelled else None

                    # Seña pagada (por texto o color verde en columna SEÑA/nombre)
                    sena_text = vals.get("sena") or vals.get("col3_extra")
                    saldo_text = vals.get("saldo") or vals.get("col4_extra")
                    sena_color = colors.get("sena") or colors.get("col3_extra")
                    name_color = colors.get("nombre")
                    paid_by_text = any(k in combined_u for k in PAID_KEYWORDS)
                    if not paid_by_text and sena_text and vals.get("sena") and MONEY_RE.match(sena_text):
                        paid_by_text = True
                    paid_by_green = (sena_color == COLOR_GREEN) or (
                        name_color == COLOR_GREEN and bool(sena_text)
                    )

                    # Notas extra (amarillo, observaciones de encabezado de día, saldo, etc.)
                    extra_notes = list(name_inline_notes)
                    if dnote:
                        extra_notes.append(f"Encabezado día: {dnote}")
                    if any(rgb == COLOR_YELLOW for rgb in colors.values()):
                        extra_notes.append("Celda amarilla (nota / posible adelantar)")
                    if sena_text and not normalize_phone_ar(sena_text)[1]:
                        extra_notes.append(f"Col. seña/extra: {sena_text}")
                    if saldo_text:
                        extra_notes.append(f"Saldo: {saldo_text}")

                    for ref_u, rgb_u, desc_u in unconfirmed_in_row:
                        unconfirmed_color_cells.append(
                            {
                                "ref": ref_u,
                                "sheet": sheet_name,
                                "date": blk_date.isoformat() if blk_date else None,
                                "time": parsed_time.strftime("%H:%M") if parsed_time else None,
                                "rgb": rgb_u,
                                "description": desc_u,
                            }
                        )

                    row_seq += 1
                    sheet_rows_found += 1
                    all_rows.append(
                        ParsedRow(
                            row_id=f"R{row_seq:05d}",
                            sheet=sheet_name,
                            row=rr,
                            col_hora=c_start,
                            cell_name_ref=cell_ref(sheet_name, rr, c_start + 1),
                            date=blk_date,
                            date_inferred=blk_date_inferred,
                            time=parsed_time,
                            raw_name=raw_name,
                            clean_name=clean_name,
                            name_key=norm_name_key(clean_name),
                            insurance=insurance,
                            phone_raw=phone_raw,
                            phone_e164=phone_e164,
                            email=email,
                            deposit_col_text=sena_text,
                            balance_col_text=saldo_text,
                            extra_notes=extra_notes,
                            row_colors=colors,
                            name_color=name_color,
                            deposit_color=sena_color,
                            band_banner=band_banner,
                            day_header_note=dnote,
                            modality=modality,
                            modality_source=modality_source,
                            service_kind=service_kind,
                            service_kind_explicit=service_kind_explicit,
                            paid_by_text=paid_by_text,
                            paid_by_green=paid_by_green,
                            cancelled=cancelled,
                            cancel_reason=cancel_reason,
                            unconfirmed_colors=unconfirmed_in_row,
                        )
                    )

        sheets_summary.append({"sheet": sheet_name, "year": year, "month": month, "rows_found": sheet_rows_found})

    # ------------------------------------------------------------------
    # 2. Unificación de pacientes a lo largo de TODAS las 21 pestañas
    # ------------------------------------------------------------------
    patients_by_key: dict[str, CanonicalPatient] = {}
    phone_to_key: dict[str, str] = {}
    patient_unifications: list[dict[str, str]] = []
    row_to_patient_key: dict[str, str] = {}

    for pr in all_rows:
        is_future = bool(pr.date and pr.date >= cutoff_date)
        matched_key: str | None = None
        match_reason: str | None = None

        if pr.name_key in patients_by_key:
            matched_key = pr.name_key
            match_reason = "Nombre normalizado idéntico"
        elif pr.phone_e164 and pr.phone_e164 in phone_to_key:
            matched_key = phone_to_key[pr.phone_e164]
            match_reason = f"Teléfono E.164 coincidente ({pr.phone_e164})"

        if matched_key is None:
            pid = f"PAT-{len(patients_by_key) + 1:04d}"
            pat = CanonicalPatient(
                canonical_id=pid,
                full_name=pr.clean_name,
                name_key=pr.name_key,
                phone_raw=pr.phone_raw,
                phone_e164=pr.phone_e164,
                email=pr.email,
                insurance=pr.insurance,
                notes=list(dict.fromkeys(pr.extra_notes)),
                appearances=1,
                first_seen_date=pr.date,
                last_seen_date=pr.date,
                has_past_appearance=not is_future,
                has_future_appearance=is_future,
                aliases_merged=[],
            )
            patients_by_key[pr.name_key] = pat
            if pr.phone_e164:
                phone_to_key[pr.phone_e164] = pr.name_key
            row_to_patient_key[pr.row_id] = pr.name_key
        else:
            pat = patients_by_key[matched_key]
            pat.appearances += 1
            if pr.date:
                if pat.first_seen_date is None or pr.date < pat.first_seen_date:
                    pat.first_seen_date = pr.date
                if pat.last_seen_date is None or pr.date > pat.last_seen_date:
                    pat.last_seen_date = pr.date
            if is_future:
                pat.has_future_appearance = True
            else:
                pat.has_past_appearance = True
            # Completar datos faltantes con la información más reciente/completa disponible
            if pr.phone_e164 and not pat.phone_e164:
                pat.phone_raw = pr.phone_raw
                pat.phone_e164 = pr.phone_e164
                phone_to_key[pr.phone_e164] = matched_key
            elif pr.phone_raw and not pat.phone_raw:
                pat.phone_raw = pr.phone_raw
            if pr.email and not pat.email:
                pat.email = pr.email
            if pr.insurance and not pat.insurance:
                pat.insurance = pr.insurance
            for n in pr.extra_notes:
                if n not in pat.notes:
                    pat.notes.append(n)
            if norm_upper(pr.clean_name) != norm_upper(pat.full_name):
                rec = {
                    "canonical_name": pat.full_name,
                    "merged_name": pr.clean_name,
                    "reason": match_reason or "Coincidencia",
                    "ref": pr.cell_name_ref,
                }
                pat.aliases_merged.append(rec)
                patient_unifications.append(rec)
            row_to_patient_key[pr.row_id] = matched_key

    # Refinar tipo de consulta cuando no era explícito: si tiene historial previo -> seguimiento; si no -> primera consulta
    for pr in all_rows:
        if not pr.service_kind_explicit:
            pat = patients_by_key[row_to_patient_key[pr.row_id]]
            if pat.has_past_appearance or (pat.first_seen_date and pr.date and pat.first_seen_date < pr.date):
                pr.service_kind = "followup"
            else:
                pr.service_kind = "first"

    # Detectar posibles duplicados ortográficos / nombre-apellido invertido entre pacientes canónicos
    possible_duplicates: list[dict[str, Any]] = []
    keys_list = sorted(patients_by_key.keys())
    token_sets = {k: set(k.split()) for k in keys_list}
    # Indexar por primer token o token más largo para O(N) práctico sin O(N^2) lento
    by_token: dict[str, list[str]] = collections.defaultdict(list)
    for k in keys_list:
        for tok in token_sets[k]:
            if len(tok) >= 4:
                by_token[tok].append(k)
    seen_pairs: set[tuple[str, str]] = set()
    for k in keys_list:
        candidates: set[str] = set()
        for tok in token_sets[k]:
            if len(tok) >= 4:
                candidates.update(by_token[tok])
        for other in candidates:
            if other <= k:
                continue
            pair = (k, other)
            if pair in seen_pairs:
                continue
            seen_pairs.add(pair)
            t1, t2 = token_sets[k], token_sets[other]
            reason = None
            if len(t1) >= 2 and t1 == t2:
                reason = "Mismas palabras en distinto orden (posible apellido/nombre invertido)"
            else:
                ratio = difflib.SequenceMatcher(None, k, other).ratio()
                if ratio >= 0.86:
                    reason = f"Grafía muy parecida (similitud {ratio:.0%})"
            if reason:
                p1, p2 = patients_by_key[k], patients_by_key[other]
                # Priorizar si al menos uno tiene turno futuro
                possible_duplicates.append(
                    {
                        "name_a": p1.full_name,
                        "name_b": p2.full_name,
                        "appearances_a": p1.appearances,
                        "appearances_b": p2.appearances,
                        "affects_future": p1.has_future_appearance or p2.has_future_appearance,
                        "reason": reason,
                    }
                )
    possible_duplicates.sort(key=lambda x: (not x["affects_future"], x["name_a"]))

    # ------------------------------------------------------------------
    # 3. Clasificación estricta de CADA fila de turno (100 % reconciliada)
    # ------------------------------------------------------------------
    slot_occupancy: dict[tuple[datetime.date, datetime.time], list[ParsedRow]] = collections.defaultdict(list)
    overlaps: list[dict[str, Any]] = []
    special_cases: dict[str, list[dict[str, Any]]] = {
        "online_fuera_de_ventana": [],
        "viernes_sueltos": [],
        "fuera_de_grilla": [],
        "sin_telefono": [],
        "sin_correo": [],
        "tipo_consulta_ambiguo": [],
        "senas_pagadas": [],
        "fechas_inferidas": [],
        "notas_amarillas": [],
    }

    for pr in all_rows:
        pat = patients_by_key[row_to_patient_key[pr.row_id]]

        if pr.date is None:
            pr.classification = "rechazado"
            pr.classification_reason = "No se pudo determinar la fecha exacta del bloque"
            continue

        if pr.date < cutoff_date:
            pr.classification = "salteado"
            pr.classification_reason = f"Turno pasado (anterior al corte {cutoff_date.isoformat()})"
            continue

        if pr.cancelled:
            pr.classification = "salteado"
            pr.classification_reason = pr.cancel_reason or "Turno cancelado en la planilla"
            continue

        if pr.time is None:
            pr.classification = "rechazado"
            pr.classification_reason = "Hora faltante o ilegible en la columna HORA"
            continue

        if pr.name_color == COLOR_RED or any(v == COLOR_RED for v in pr.row_colors.values()):
            pr.classification = "rechazado"
            pr.classification_reason = "Celda marcada en rojo con texto (confirmar si es cancelación o cierre)"
            continue

        if pr.unconfirmed_colors and not leyenda_confirmada:
            descs = "; ".join(f"{ref} ({rgb}: {d})" for ref, rgb, d in pr.unconfirmed_colors)
            pr.classification = "rechazado"
            pr.classification_reason = f"Color sin significado confirmado: {descs}"
            continue

        # Candidato a importar: verificar superposición dentro de la propia planilla
        slot_key = (pr.date, pr.time)
        slot_occupancy[slot_key].append(pr)

    # Resolver superposiciones en la planilla (si hay >1 fila en mismo día+hora, se rechazan TODAS las superpuestas para revisión)
    for (dt, tm), group in sorted(slot_occupancy.items()):
        if len(group) > 1:
            refs = [g.cell_name_ref for g in group]
            names = [g.clean_name for g in group]
            overlaps.append(
                {
                    "date": dt.isoformat(),
                    "time": tm.strftime("%H:%M"),
                    "source": "planilla_interna",
                    "refs": refs,
                    "names": names,
                }
            )
            for g in group:
                g.classification = "rechazado"
                g.classification_reason = (
                    f"Superposición en la planilla el {dt.isoformat()} a las {tm.strftime('%H:%M')} ({', '.join(refs)})"
                )
        else:
            pr = group[0]
            pr.classification = "importar"
            pr.classification_reason = "Turno activo válido desde el corte"
            pat = patients_by_key[row_to_patient_key[pr.row_id]]

            # Registrar casos especiales (plan sección 3)
            hm = (pr.time.hour, pr.time.minute)
            wd = pr.date.weekday()
            if pr.modality == "video":
                # Miércoles online público es sólo 16:30; lun/mar/jue es en horarios públicos; viernes a demanda
                if wd == 2 and hm != (16, 30):
                    pr.warnings.append("Online fuera de ventana pública (miércoles antes de 16:30)")
                    special_cases["online_fuera_de_ventana"].append(
                        {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name}
                    )
                elif wd == 4:
                    pr.warnings.append("Online en viernes a demanda")
                    special_cases["online_fuera_de_ventana"].append(
                        {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name}
                    )

            if wd == 4:
                pr.warnings.append("Viernes suelto (fuera de grilla pública)")
                special_cases["viernes_sueltos"].append(
                    {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name, "modality": pr.modality}
                )
            elif hm not in DEFAULT_PUBLIC_GRID.get(wd, []):
                pr.warnings.append("Horario fuera de la grilla habitual")
                special_cases["fuera_de_grilla"].append(
                    {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "weekday": WEEKDAY_ES[wd], "patient": pat.full_name}
                )

            if not pat.phone_raw:
                pr.warnings.append("Sin teléfono en la planilla")
                special_cases["sin_telefono"].append(
                    {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name}
                )

            if not pat.email:
                special_cases["sin_correo"].append(
                    {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name}
                )

            if not pr.service_kind_explicit:
                special_cases["tipo_consulta_ambiguo"].append(
                    {
                        "ref": pr.cell_name_ref,
                        "date": pr.date.isoformat(),
                        "time": pr.time.strftime("%H:%M"),
                        "patient": pat.full_name,
                        "inferred": "Primera consulta" if pr.service_kind == "first" else "Consulta de seguimiento",
                    }
                )

            is_paid = pr.paid_by_text or (leyenda_confirmada and pr.paid_by_green)
            if is_paid or pr.paid_by_green:
                special_cases["senas_pagadas"].append(
                    {
                        "ref": pr.cell_name_ref,
                        "date": pr.date.isoformat(),
                        "time": pr.time.strftime("%H:%M"),
                        "patient": pat.full_name,
                        "by_text": pr.paid_by_text,
                        "by_green": pr.paid_by_green,
                        "applied_as_paid": is_paid,
                    }
                )

            if pr.date_inferred:
                special_cases["fechas_inferidas"].append(
                    {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name}
                )

            if any(rgb == COLOR_YELLOW for rgb in pr.row_colors.values()):
                special_cases["notas_amarillas"].append(
                    {"ref": pr.cell_name_ref, "date": pr.date.isoformat(), "time": pr.time.strftime("%H:%M"), "patient": pat.full_name, "notes": pr.extra_notes}
                )

    # ------------------------------------------------------------------
    # 4. Consolidar bloqueos rojos (omitiendo cualquier franja con turno activo)
    # ------------------------------------------------------------------
    active_intervals_by_date: dict[datetime.date, list[tuple[datetime.time, datetime.time]]] = collections.defaultdict(list)
    for pr in all_rows:
        if pr.classification == "importar" and pr.date and pr.time:
            dt_start = datetime.datetime.combine(pr.date, pr.time)
            dt_end = dt_start + datetime.timedelta(minutes=60)
            active_intervals_by_date[pr.date].append((pr.time, dt_end.time()))

    red_by_date: dict[datetime.date, list[tuple[datetime.time, str, str]]] = collections.defaultdict(list)
    for sname, rdt, rtm, cref in red_slots_raw:
        # Omitir si choca con un turno activo en el mismo horario
        cand_s = datetime.datetime.combine(rdt, rtm)
        cand_e = cand_s + datetime.timedelta(minutes=60)
        conflicts = any(
            datetime.datetime.combine(rdt, a_s) < cand_e and datetime.datetime.combine(rdt, a_e) > cand_s
            for a_s, a_e in active_intervals_by_date.get(rdt, [])
        )
        if not conflicts:
            red_by_date[rdt].append((rtm, sname, cref))

    red_blocks: list[RedBlock] = []
    for rdt in sorted(red_by_date.keys()):
        items = sorted(set((tm, sn, cr) for tm, sn, cr in red_by_date[rdt]), key=lambda x: x[0])
        # Deduplicar misma hora
        dedup: list[tuple[datetime.time, str, list[str]]] = []
        for tm, sn, cr in items:
            if dedup and dedup[-1][0] == tm:
                dedup[-1][2].append(cr)
            else:
                dedup.append((tm, sn, [cr]))
        # Unir horas contiguas (ej. 08:00 + 09:00 -> 08:00..10:00)
        cur_s: datetime.datetime | None = None
        cur_e: datetime.datetime | None = None
        cur_sheet = ""
        cur_cells: list[str] = []
        for tm, sn, crs in dedup:
            s_dt = datetime.datetime.combine(rdt, tm)
            e_dt = s_dt + datetime.timedelta(minutes=60)
            if cur_s is None:
                cur_s, cur_e, cur_sheet, cur_cells = s_dt, e_dt, sn, list(crs)
            elif s_dt <= cur_e:
                cur_e = max(cur_e, e_dt)
                cur_cells.extend(crs)
            else:
                red_blocks.append(RedBlock(cur_sheet, rdt, cur_s.time(), cur_e.time(), cur_cells, "Bloqueo rojo en planilla"))
                cur_s, cur_e, cur_sheet, cur_cells = s_dt, e_dt, sn, list(crs)
        if cur_s is not None and cur_e is not None:
            red_blocks.append(RedBlock(cur_sheet, rdt, cur_s.time(), cur_e.time(), cur_cells, "Bloqueo rojo en planilla"))

    # ------------------------------------------------------------------
    # 5. Verificación matemática de cierre de cuentas (plan sección 3)
    # ------------------------------------------------------------------
    cnt_import = sum(1 for r in all_rows if r.classification == "importar")
    cnt_skip_past = sum(1 for r in all_rows if r.classification == "salteado" and r.date and r.date < cutoff_date)
    cnt_skip_cancel = sum(1 for r in all_rows if r.classification == "salteado" and not (r.date and r.date < cutoff_date))
    cnt_reject = sum(1 for r in all_rows if r.classification == "rechazado")

    assert len(all_rows) == cnt_import + cnt_skip_past + cnt_skip_cancel + cnt_reject, "Reconciliación de turnos rota"
    total_patient_mentions = sum(p.appearances for p in patients_by_key.values())
    assert total_patient_mentions == len(all_rows), "Reconciliación de pacientes rota"

    return {
        "file_name": xlsx_path.name,
        "file_sha256": file_sha256,
        "cutoff_date": cutoff_date.isoformat(),
        "leyenda_confirmada": leyenda_confirmada,
        "sheets_count": len(sheets_summary),
        "sheets_summary": sheets_summary,
        "rows": all_rows,
        "row_to_patient_key": row_to_patient_key,
        "patients": patients_by_key,
        "patient_unifications": patient_unifications,
        "possible_duplicates": possible_duplicates,
        "overlaps": overlaps,
        "red_blocks": red_blocks,
        "red_text_cells": red_text_cells,
        "unconfirmed_color_cells": unconfirmed_color_cells,
        "special_cases": special_cases,
        "reconciliation": {
            "total_turnos_detectados": len(all_rows),
            "turnos_a_importar": cnt_import,
            "turnos_salteados_pasados": cnt_skip_past,
            "turnos_salteados_cancelados": cnt_skip_cancel,
            "turnos_rechazados": cnt_reject,
            "cierre_turnos_ok": len(all_rows) == (cnt_import + cnt_skip_past + cnt_skip_cancel + cnt_reject),
            "total_apariciones_paciente": total_patient_mentions,
            "fichas_pacientes_unicas": len(patients_by_key),
            "unificaciones_nombre_distinto": len(patient_unifications),
            "pacientes_con_turno_futuro": sum(1 for p in patients_by_key.values() if p.has_future_appearance),
            "pacientes_solo_historial_pasado": sum(1 for p in patients_by_key.values() if not p.has_future_appearance),
            "pacientes_sin_telefono": sum(1 for p in patients_by_key.values() if not p.phone_raw),
            "pacientes_con_email": sum(1 for p in patients_by_key.values() if p.email),
            "bloqueos_rojos_consolidados": len(red_blocks),
            "celdas_rojas_con_texto": len(red_text_cells),
            "celdas_color_sin_confirmar": len(unconfirmed_color_cells),
            "superposiciones": len(overlaps),
            "posibles_duplicados_ortograficos": len(possible_duplicates),
        },
    }


def load_db_url(repo_root: Path) -> str:
    env_url = os.environ.get("SUPABASE_DB_URL") or os.environ.get("DATABASE_URL")
    if env_url:
        return env_url.strip()
    env_file = repo_root / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == "SUPABASE_DB_URL":
                return v.strip().strip('"').strip("'")
    raise RuntimeError("No se encontró SUPABASE_DB_URL en entorno ni en .env")


def run_psql(db_url: str, sql: str, app_name: str = "cita-suite-import") -> str:
    env = os.environ.copy()
    env["PGAPPNAME"] = app_name
    proc = subprocess.run(
        ["psql", db_url, "-X", "-v", "ON_ERROR_STOP=1", "-Atq"],
        input=sql,
        text=True,
        capture_output=True,
        env=env,
        timeout=180,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"psql falló (exit {proc.returncode}): {proc.stderr.strip()}")
    return proc.stdout.strip()


def sql_lit(value: str | None) -> str:
    if value is None:
        return "null"
    return "'" + value.replace("'", "''") + "'"


def check_db_overlaps(parsed: dict[str, Any], db_url: str, business_id: str) -> list[dict[str, Any]]:
    """Consulta de sólo lectura en producción para detectar turnos públicos/manuales ya cargados que se superpongan."""
    cutoff = parsed["cutoff_date"]
    out = run_psql(
        db_url,
        f"""
        select coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id,
          'starts_at', a.starts_at,
          'ends_at', a.ends_at,
          'source', a.source,
          'status', a.status
        )), '[]'::jsonb)::text
        from public.appointments a
        where a.business_id = {sql_lit(business_id)}::uuid
          and a.status in ('reserved', 'confirmed', 'reschedule_requested')
          and a.starts_at >= ({sql_lit(cutoff)}::date::timestamp at time zone {sql_lit(TZ_NAME_DEFAULT)});
        """,
        app_name="cita-import-check-overlaps",
    )
    existing = json.loads(out or "[]")
    db_overlaps: list[dict[str, Any]] = []
    for ex in existing:
        ex_s = datetime.datetime.fromisoformat(ex["starts_at"].replace("Z", "+00:00"))
        ex_e = datetime.datetime.fromisoformat(ex["ends_at"].replace("Z", "+00:00"))
        for pr in parsed["rows"]:
            if pr.classification != "importar" or not pr.date or not pr.time:
                continue
            pr_s = datetime.datetime.combine(pr.date, pr.time, tzinfo=TZ_OFFSET_AR)
            pr_e = pr_s + datetime.timedelta(minutes=60)
            if pr_s < ex_e and pr_e > ex_s:
                pr.classification = "rechazado"
                pr.classification_reason = (
                    f"Superposición con turno existente en base ({ex['source']}, {ex['status']})"
                )
                db_overlaps.append(
                    {
                        "date": pr.date.isoformat(),
                        "time": pr.time.strftime("%H:%M"),
                        "source": f"base_de_datos ({ex['source']})",
                        "refs": [pr.cell_name_ref],
                        "names": [pr.clean_name],
                        "existing_appointment_id": ex["id"],
                    }
                )
    if db_overlaps:
        parsed["overlaps"].extend(db_overlaps)
        parsed["reconciliation"]["turnos_a_importar"] = sum(1 for r in parsed["rows"] if r.classification == "importar")
        parsed["reconciliation"]["turnos_rechazados"] = sum(1 for r in parsed["rows"] if r.classification == "rechazado")
        parsed["reconciliation"]["superposiciones"] = len(parsed["overlaps"])
    return db_overlaps


def write_private_reports(parsed: dict[str, Any], out_md: Path, out_json: Path) -> None:
    rec = parsed["reconciliation"]
    patients: dict[str, CanonicalPatient] = parsed["patients"]
    rows: list[ParsedRow] = parsed["rows"]
    rejected = [r for r in rows if r.classification == "rechazado"]
    to_import = [r for r in rows if r.classification == "importar"]
    sp = parsed["special_cases"]

    lines: list[str] = []
    lines.append(f"# Informe privado de ensayo de importación — corte desde {parsed['cutoff_date']}")
    lines.append("")
    lines.append("> **Documento estrictamente privado (fuera de Git).** Contiene nombres y observaciones reales de la planilla para que Natalia y su secretaria revisen y limpien conflictos antes de la carga definitiva del viernes previo al arranque.")
    lines.append("")
    lines.append(f"- **Archivo leído:** `{parsed['file_name']}` (`SHA-256: {parsed['file_sha256'][:16]}…`)")
    lines.append(f"- **Pestañas analizadas:** {parsed['sheets_count']}")
    lines.append(f"- **Fecha de corte (turnos activos a importar):** `{parsed['cutoff_date']}` en adelante")
    lines.append(f"- **Leyenda de colores confirmada por escrito:** {'Sí' if parsed['leyenda_confirmada'] else 'No todavía (nada que dependa de color sin confirmar se carga como dato)'}")
    lines.append("")
    lines.append("## 1. Cierre de cuentas (reconciliación 100 %)")
    lines.append("")
    lines.append("| Concepto | Cantidad |")
    lines.append("|---|---:|")
    lines.append(f"| Total de filas de turno detectadas en las {parsed['sheets_count']} pestañas | **{rec['total_turnos_detectados']}** |")
    lines.append(f"| → Turnos activos a importar (desde `{parsed['cutoff_date']}`) | **{rec['turnos_a_importar']}** |")
    lines.append(f"| → Turnos salteados por pasados (anteriores a `{parsed['cutoff_date']}`) | {rec['turnos_salteados_pasados']} |")
    lines.append(f"| → Turnos salteados por cancelados / ausencia | {rec['turnos_salteados_cancelados']} |")
    lines.append(f"| → Turnos rechazados (requieren revisión antes del viernes) | **{rec['turnos_rechazados']}** |")
    lines.append(f"| **¿Cierran las cuentas de turnos?** | **{'SÍ' if rec['cierre_turnos_ok'] else 'NO'}** |")
    lines.append(f"| Total de apariciones de paciente (todas las pestañas) | {rec['total_apariciones_paciente']} |")
    lines.append(f"| Fichas únicas de pacientes a crear (historial completo + futuros) | **{rec['fichas_pacientes_unicas']}** |")
    lines.append(f"| → Pacientes con al menos un turno futuro | {rec['pacientes_con_turno_futuro']} |")
    lines.append(f"| → Pacientes sólo de meses pasados (se importa su ficha) | {rec['pacientes_solo_historial_pasado']} |")
    lines.append(f"| Unificaciones automáticas por teléfono con grafía distinta | {rec['unificaciones_nombre_distinto']} |")
    lines.append(f"| Posibles duplicados ortográficos / orden invertido para revisar | **{rec['posibles_duplicados_ortograficos']}** |")
    lines.append(f"| Bloqueos rojos consolidados (días/horarios sin turnos desde corte) | {rec['bloqueos_rojos_consolidados']} |")
    lines.append(f"| Celdas rojas con texto en meses futuros (revisión obligatoria) | **{rec['celdas_rojas_con_texto']}** |")
    lines.append(f"| Celdas con color sin confirmar en meses futuros | **{rec['celdas_color_sin_confirmar']}** |")
    lines.append(f"| Superposiciones detectadas (planilla o base) | **{rec['superposiciones']}** |")
    lines.append("")

    lines.append("## 2. Leyenda de colores a confirmar por escrito")
    lines.append("")
    lines.append("Antes de la carga definitiva del viernes, confirmar por escrito:")
    lines.append("1. **Rojo (`FF0000`) en celdas vacías:** confirmado como bloqueo de agenda (no ofrecer en el turnero).")
    lines.append("2. **Rojo (`FF0000`) con texto:** revisar la lista de la sección 3 (pueden ser cancelaciones o avisos de cierre).")
    lines.append("3. **Verde (`00FF00`):** confirmar si en la columna `SEÑA` / `NOMBRE` significa seña pagada o turno confirmado.")
    lines.append("4. **Amarillo (`FFFF00`):** confirmar que pasa como nota interna (p. ej. adelantar turno) sin cambiar estado.")
    lines.append("5. **Colores con baja seguridad** (`B6D7A8` verde claro, `F9CB9C` naranja claro, `9900FF` violeta, `A2C4C9` gris azulado, etc.): revisar la sección 3.")
    lines.append("")

    lines.append("## 3. Turnos rechazados que requieren revisión ({})".format(len(rejected)))
    lines.append("")
    if not rejected:
        lines.append("No se rechazó ningún turno.")
    else:
        lines.append("| Celda | Fecha | Hora | Nombre en planilla | Motivo del rechazo |")
        lines.append("|---|---|---|---|---|")
        for r in rejected:
            lines.append(
                f"| `{r.cell_name_ref}` | {r.date.isoformat() if r.date else 'sin fecha'} | {r.time.strftime('%H:%M') if r.time else 'sin hora'} | {r.raw_name.replace('|', '/')} | {r.classification_reason.replace('|', '/')} |"
            )
    lines.append("")

    lines.append("## 4. Celdas rojas con texto en meses futuros ({})".format(len(parsed["red_text_cells"])))
    lines.append("")
    if not parsed["red_text_cells"]:
        lines.append("Ninguna.")
    else:
        lines.append("| Celda | Fecha | Hora | Texto encontrado |")
        lines.append("|---|---|---|---|")
        for item in parsed["red_text_cells"]:
            lines.append(
                f"| `{item['ref']}` | {item['date']} | {item['time'] or '-'} | {item['text'].replace('|', '/')} |"
            )
    lines.append("")

    lines.append("## 5. Superposiciones detectadas ({})".format(len(parsed["overlaps"])))
    lines.append("")
    if not parsed["overlaps"]:
        lines.append("No se detectaron superposiciones.")
    else:
        lines.append("| Fecha | Hora | Origen | Celdas | Nombres |")
        lines.append("|---|---|---|---|---|")
        for ov in parsed["overlaps"]:
            lines.append(
                f"| {ov['date']} | {ov['time']} | {ov['source']} | {', '.join(ov['refs'])} | {' / '.join(ov['names'])} |"
            )
    lines.append("")

    lines.append("## 6. Posibles nombres duplicados o escritos distinto ({})".format(len(parsed["possible_duplicates"])))
    lines.append("")
    if not parsed["possible_duplicates"]:
        lines.append("No se detectaron pares dudosos.")
    else:
        lines.append("| Nombre A (apariciones) | Nombre B (apariciones) | Afecta turno futuro | Motivo |")
        lines.append("|---|---|---|---|")
        for dup in parsed["possible_duplicates"][:120]:
            lines.append(
                f"| {dup['name_a']} ({dup['appearances_a']}) | {dup['name_b']} ({dup['appearances_b']}) | {'Sí' if dup['affects_future'] else 'Sólo historial'} | {dup['reason']} |"
            )
        if len(parsed["possible_duplicates"]) > 120:
            lines.append(f"\n*Se muestran los primeros 120 de {len(parsed['possible_duplicates'])} pares (ver lista completa en el JSON privado).*")
    lines.append("")

    lines.append("## 7. Casos especiales en los {} turnos a importar".format(len(to_import)))
    lines.append("")
    lines.append(f"- **Turnos online fuera de ventanas públicas:** {len(sp['online_fuera_de_ventana'])} (se importan igual).")
    lines.append(f"- **Turnos en viernes sueltos:** {len(sp['viernes_sueltos'])} (se importan igual).")
    lines.append(f"- **Turnos fuera de la grilla habitual:** {len(sp['fuera_de_grilla'])} (se importan con `ignore_break = true`).")
    lines.append(f"- **Turnos activos sin teléfono en la planilla:** {len(sp['sin_telefono'])}.")
    lines.append(f"- **Turnos activos sin correo electrónico:** {len(sp['sin_correo'])} (quedan cubiertos en «Recordatorios» D3).")
    lines.append(f"- **Turnos con tipo de consulta deducido (no escrito explícitamente):** {len(sp['tipo_consulta_ambiguo'])}.")
    lines.append(f"- **Turnos con seña marcada pagada (texto o verde):** {len(sp['senas_pagadas'])} (confirmados por texto: {sum(1 for x in sp['senas_pagadas'] if x['by_text'])}; sólo por color verde: {sum(1 for x in sp['senas_pagadas'] if x['by_green'] and not x['by_text'])}).")
    lines.append(f"- **Turnos con nota amarilla:** {len(sp['notas_amarillas'])}.")
    lines.append(f"- **Turnos en bloques con fecha inferida (+7 días):** {len(sp['fechas_inferidas'])}.")
    lines.append("")

    for section_title, items_list, cols_spec in [
        ("7.1 Turnos online fuera de ventanas públicas", sp["online_fuera_de_ventana"], ["ref", "date", "time", "patient"]),
        ("7.2 Viernes sueltos", sp["viernes_sueltos"], ["ref", "date", "time", "patient", "modality"]),
        ("7.3 Horarios fuera de grilla habitual", sp["fuera_de_grilla"], ["ref", "date", "weekday", "time", "patient"]),
        ("7.4 Turnos activos sin teléfono", sp["sin_telefono"], ["ref", "date", "time", "patient"]),
        ("7.5 Turnos con seña pagada o celda verde", sp["senas_pagadas"], ["ref", "date", "time", "patient", "by_text", "by_green"]),
        ("7.6 Turnos con tipo de consulta inferido", sp["tipo_consulta_ambiguo"], ["ref", "date", "time", "patient", "inferred"]),
        ("7.7 Turnos en bloques con fecha inferida", sp["fechas_inferidas"], ["ref", "date", "time", "patient"]),
    ]:
        if items_list:
            lines.append(f"### {section_title} ({len(items_list)})")
            lines.append("")
            lines.append("| " + " | ".join(cols_spec) + " |")
            lines.append("|" + "|".join(["---"] * len(cols_spec)) + "|")
            for item in items_list[:100]:
                lines.append("| " + " | ".join(str(item.get(k, "")).replace("|", "/") for k in cols_spec) + " |")
            if len(items_list) > 100:
                lines.append(f"\n*Se muestran los primeros 100 de {len(items_list)} (ver JSON privado completo).*")
            lines.append("")

    lines.append("## 8. Bloqueos rojos consolidados a cargar ({})".format(len(parsed["red_blocks"])))
    lines.append("")
    if not parsed["red_blocks"]:
        lines.append("Ninguno.")
    else:
        lines.append("| Fecha | Día | Desde | Hasta | Pestaña | Celdas |")
        lines.append("|---|---|---|---|---|---|")
        for rb in parsed["red_blocks"]:
            lines.append(
                f"| {rb.date.isoformat()} | {WEEKDAY_ES[rb.date.weekday()]} | {rb.starts_time.strftime('%H:%M')} | {rb.ends_time.strftime('%H:%M')} | {rb.sheet} | {', '.join(rb.cells[:5])}{'…' if len(rb.cells) > 5 else ''} |"
            )
    lines.append("")

    out_md.parent.mkdir(parents=True, exist_ok=True)
    out_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    os.chmod(out_md, 0o600)

    json_payload = {
        "file_name": parsed["file_name"],
        "file_sha256": parsed["file_sha256"],
        "cutoff_date": parsed["cutoff_date"],
        "leyenda_confirmada": parsed["leyenda_confirmada"],
        "reconciliation": rec,
        "sheets_summary": parsed["sheets_summary"],
        "rejected_rows": [
            {
                "row_id": r.row_id,
                "ref": r.cell_name_ref,
                "date": r.date.isoformat() if r.date else None,
                "time": r.time.strftime("%H:%M") if r.time else None,
                "raw_name": r.raw_name,
                "reason": r.classification_reason,
            }
            for r in rejected
        ],
        "red_text_cells": parsed["red_text_cells"],
        "unconfirmed_color_cells": parsed["unconfirmed_color_cells"],
        "overlaps": parsed["overlaps"],
        "possible_duplicates": parsed["possible_duplicates"],
        "patient_unifications": parsed["patient_unifications"],
        "special_cases": sp,
        "red_blocks": [
            {
                "sheet": rb.sheet,
                "date": rb.date.isoformat(),
                "starts_time": rb.starts_time.strftime("%H:%M"),
                "ends_time": rb.ends_time.strftime("%H:%M"),
                "cells": rb.cells,
            }
            for rb in parsed["red_blocks"]
        ],
    }
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(json_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.chmod(out_json, 0o600)


def apply_import(
    parsed: dict[str, Any],
    db_url: str,
    business_id: str,
    label: str,
    omitir_rechazados: bool,
    deposit_amount_override: int | None,
) -> dict[str, Any]:
    db_overlaps = check_db_overlaps(parsed, db_url, business_id)
    if db_overlaps:
        raise RuntimeError(
            f"Abortado por seguridad: se detectaron {len(db_overlaps)} superposiciones con turnos ya existentes en el consultorio."
        )
    if parsed["overlaps"]:
        raise RuntimeError(
            f"Abortado por seguridad: hay {len(parsed['overlaps'])} superposiciones sin resolver en la planilla."
        )
    rejected_count = parsed["reconciliation"]["turnos_rechazados"]
    if rejected_count > 0 and not omitir_rechazados:
        raise RuntimeError(
            f"Abortado: hay {rejected_count} filas rechazadas sin confirmar. Revisá el ensayo o pasá --omitir-rechazados explícitamente."
        )

    # Leer metadatos del consultorio (owner, profesional, servicios, integración y monto de seña)
    meta_raw = run_psql(
        db_url,
        f"""
        select jsonb_build_object(
          'business_name', b.name,
          'timezone', b.timezone,
          'owner_id', (select bu.user_id from public.business_users bu where bu.business_id = b.id and bu.role = 'owner' and bu.status = 'active' order by bu.created_at limit 1),
          'professional_id', (select p.id from public.professionals p where p.business_id = b.id and p.is_active order by p.created_at limit 1),
          'professional_name', (select p.name from public.professionals p where p.business_id = b.id and p.is_active order by p.created_at limit 1),
          'services', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'duration_minutes', s.duration_minutes)), '[]'::jsonb) from public.services s where s.business_id = b.id and s.is_active),
          'integration', (select jsonb_build_object('id', bi.id, 'revision', bi.revision, 'theme', bi.theme, 'video_instructions', bi.video_instructions) from public.booking_integrations bi where bi.business_id = b.id and bi.is_active order by bi.created_at limit 1),
          'deposit_fixed_amount', (select coalesce(dp.fixed_amount, 40000) from public.deposit_policies dp where dp.business_id = b.id)
        )::text
        from public.businesses b
        where b.id = {sql_lit(business_id)}::uuid;
        """,
        app_name="cita-import-meta",
    )
    if not meta_raw:
        raise RuntimeError(f"Consultorio no encontrado: {business_id}")
    meta = json.loads(meta_raw)
    owner_id = meta["owner_id"]
    prof_id = meta["professional_id"]
    prof_name = meta["professional_name"]
    services = meta["services"]
    if not owner_id or not prof_id or not services:
        raise RuntimeError("El consultorio debe tener owner activo, profesional activo y al menos un servicio activo.")

    svc_first = next((s for s in services if "primera" in norm_upper(s["name"])), services[0])
    svc_follow = next((s for s in services if "seguimiento" in norm_upper(s["name"]) or "control" in norm_upper(s["name"])), services[-1])
    integration = meta["integration"]
    deposit_amount = deposit_amount_override or int(meta.get("deposit_fixed_amount") or 40000)

    batch_id = str(uuid.uuid4())
    patients: dict[str, CanonicalPatient] = parsed["patients"]
    rows_to_import = [r for r in parsed["rows"] if r.classification == "importar"]
    leyenda_ok = bool(parsed["leyenda_confirmada"])

    patient_uuids: dict[str, str] = {k: str(uuid.uuid4()) for k in patients.keys()}
    sql_parts: list[str] = ["BEGIN;"]

    batch_summary = json.dumps(parsed["reconciliation"], ensure_ascii=False)
    sql_parts.append(
        f"""
        insert into private.spreadsheet_import_batches(id, business_id, label, source_checksum, cutoff_date, summary)
        values ({sql_lit(batch_id)}::uuid, {sql_lit(business_id)}::uuid, {sql_lit(label)}, {sql_lit(parsed['file_sha256'])}, {sql_lit(parsed['cutoff_date'])}::date, {sql_lit(batch_summary)}::jsonb);
        """
    )

    # 1. Insertar TODAS las fichas de pacientes (con correo en el alta, sin UPDATE posterior)
    for pkey, pat in patients.items():
        pid = patient_uuids[pkey]
        notes_joined = " · ".join(pat.notes)[:1500] if pat.notes else None
        origin_meta = json.dumps(
            {
                "source": "spreadsheet_import",
                "batch_id": batch_id,
                "appearances": pat.appearances,
            },
            ensure_ascii=False,
        )
        sql_parts.append(
            f"""
            insert into public.patients(
              id, business_id, owner_id, full_name, phone, phone_raw, phone_e164,
              email, insurance, notes, origin, origin_metadata
            ) values (
              {sql_lit(pid)}::uuid, {sql_lit(business_id)}::uuid, {sql_lit(owner_id)}::uuid,
              {sql_lit(pat.full_name)}, {sql_lit(pat.phone_raw)}, {sql_lit(pat.phone_raw)}, {sql_lit(pat.phone_e164)},
              {sql_lit(pat.email)}, {sql_lit(pat.insurance)}, {sql_lit(notes_joined)},
              'import', {sql_lit(origin_meta)}::jsonb
            );
            insert into private.spreadsheet_import_records(batch_id, business_id, entity_type, entity_id)
            values ({sql_lit(batch_id)}::uuid, {sql_lit(business_id)}::uuid, 'patient', {sql_lit(pid)}::uuid);
            """
        )

    # 2. Insertar turnos activos con source = 'import' (0 booking_receipt, 0 señas impagas)
    appt_uuids: list[str] = []
    paid_count = 0
    video_count = 0
    for pr in rows_to_import:
        assert pr.date is not None and pr.time is not None
        aid = str(uuid.uuid4())
        appt_uuids.append(aid)
        pkey = parsed["row_to_patient_key"][pr.row_id]
        pid = patient_uuids[pkey]
        svc = svc_first if pr.service_kind == "first" else svc_follow
        dur = int(svc["duration_minutes"])
        starts_dt = datetime.datetime.combine(pr.date, pr.time, tzinfo=TZ_OFFSET_AR)
        ends_dt = starts_dt + datetime.timedelta(minutes=dur)
        is_paid = pr.paid_by_text or (leyenda_ok and pr.paid_by_green)
        status = "confirmed" if is_paid else "reserved"
        confirmed_expr = "now()" if is_paid else "null"
        note_bits = [f"Importado ({pr.cell_name_ref})"]
        if pr.modality == "video":
            note_bits.append("Modalidad: online")
        note_bits.extend(pr.extra_notes)
        internal_note = " · ".join(dict.fromkeys(note_bits))[:1000]

        sql_parts.append(
            f"""
            insert into public.appointments(
              id, business_id, patient_id, service_id, professional_id,
              starts_at, ends_at, blocking_starts_at, blocking_ends_at,
              status, source, ignore_break, confirmed_at,
              service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot,
              internal_note
            ) values (
              {sql_lit(aid)}::uuid, {sql_lit(business_id)}::uuid, {sql_lit(pid)}::uuid,
              {sql_lit(svc['id'])}::uuid, {sql_lit(prof_id)}::uuid,
              {sql_lit(starts_dt.isoformat())}::timestamptz, {sql_lit(ends_dt.isoformat())}::timestamptz,
              {sql_lit(starts_dt.isoformat())}::timestamptz, {sql_lit(ends_dt.isoformat())}::timestamptz,
              {sql_lit(status)}, 'import', true, {confirmed_expr},
              {sql_lit(svc['name'])}, {sql_lit(prof_name)}, {dur},
              {sql_lit(internal_note)}
            );
            insert into private.spreadsheet_import_records(batch_id, business_id, entity_type, entity_id)
            values ({sql_lit(batch_id)}::uuid, {sql_lit(business_id)}::uuid, 'appointment', {sql_lit(aid)}::uuid);
            """
        )

        if pr.modality == "video" and integration:
            video_count += 1
            fp = hashlib.sha256(f"import:{batch_id}:{aid}".encode()).hexdigest()
            sql_parts.append(
                f"""
                insert into public.appointment_booking_contexts(
                  appointment_id, business_id, integration_id, integration_revision,
                  contract_version, theme_snapshot, entry_point, modality,
                  video_instructions_snapshot, context_fingerprint
                ) values (
                  {sql_lit(aid)}::uuid, {sql_lit(business_id)}::uuid, {sql_lit(integration['id'])}::uuid,
                  {int(integration['revision'])}, 1, {sql_lit(integration['theme'])}, 'public_page', 'video',
                  {sql_lit(integration.get('video_instructions'))}, {sql_lit(fp)}
                );
                """
            )

        if is_paid:
            paid_count += 1
            due_dt = starts_dt - datetime.timedelta(days=7)
            sql_parts.append(
                f"""
                insert into public.appointment_deposits(
                  business_id, appointment_id, status, amount, currency,
                  request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
                  policy_revision, request_from, due_at, auto_cancel, recorded_at, note
                ) values (
                  {sql_lit(business_id)}::uuid, {sql_lit(aid)}::uuid, 'paid', {deposit_amount}, 'ARS',
                  7, 168, 24, 48, 1, now(), {sql_lit(due_dt.isoformat())}::timestamptz,
                  false, now(), 'Seña registrada como pagada en planilla importada'
                );
                insert into private.spreadsheet_import_records(batch_id, business_id, entity_type, entity_id)
                values ({sql_lit(batch_id)}::uuid, {sql_lit(business_id)}::uuid, 'appointment_deposit', {sql_lit(aid)}::uuid);
                """
            )

    # 3. Insertar bloqueos rojos consolidados (availability_exceptions type='blocked')
    red_blocks: list[RedBlock] = parsed["red_blocks"]
    for rb in red_blocks:
        eid = str(uuid.uuid4())
        s_dt = datetime.datetime.combine(rb.date, rb.starts_time, tzinfo=TZ_OFFSET_AR)
        e_dt = datetime.datetime.combine(rb.date, rb.ends_time, tzinfo=TZ_OFFSET_AR)
        sql_parts.append(
            f"""
            insert into public.availability_exceptions(
              id, business_id, professional_id, type, starts_at, ends_at, reason
            ) values (
              {sql_lit(eid)}::uuid, {sql_lit(business_id)}::uuid, {sql_lit(prof_id)}::uuid,
              'blocked', {sql_lit(s_dt.isoformat())}::timestamptz, {sql_lit(e_dt.isoformat())}::timestamptz,
              {sql_lit(rb.reason)}
            );
            insert into private.spreadsheet_import_records(batch_id, business_id, entity_type, entity_id)
            values ({sql_lit(batch_id)}::uuid, {sql_lit(business_id)}::uuid, 'availability_exception', {sql_lit(eid)}::uuid);
            """
        )

    # 4. Invariante de seguridad ANTES de COMMIT: 0 eventos/entregas de correo y 0 señas pendientes para el lote
    sql_parts.append(
        f"""
        do $$
        declare
          v_email_events bigint;
          v_email_deliveries bigint;
          v_contact_events bigint;
          v_pending_deposits bigint;
        begin
          select count(*) into v_email_events
          from private.appointment_email_events e
          join private.spreadsheet_import_records r
            on r.batch_id = {sql_lit(batch_id)}::uuid and r.entity_type = 'appointment' and r.entity_id = e.appointment_id;

          select count(*) into v_email_deliveries
          from private.appointment_email_deliveries d
          join private.spreadsheet_import_records r
            on r.batch_id = {sql_lit(batch_id)}::uuid and r.entity_type = 'appointment' and r.entity_id = d.appointment_id;

          select count(*) into v_contact_events
          from private.patient_email_contact_events c
          join private.spreadsheet_import_records r
            on r.batch_id = {sql_lit(batch_id)}::uuid and r.entity_type = 'patient' and r.entity_id = c.patient_id;

          select count(*) into v_pending_deposits
          from public.appointment_deposits ad
          join private.spreadsheet_import_records r
            on r.batch_id = {sql_lit(batch_id)}::uuid and r.entity_type = 'appointment' and r.entity_id = ad.appointment_id
          where ad.status = 'pending';

          if v_email_events > 0 or v_email_deliveries > 0 or v_contact_events > 0 or v_pending_deposits > 0 then
            raise exception 'IMPORT_SAFETY_INVARIANT_VIOLATED: email_events=%, email_deliveries=%, contact_events=%, pending_deposits=%',
              v_email_events, v_email_deliveries, v_contact_events, v_pending_deposits;
          end if;
        end $$;
        COMMIT;
        select jsonb_build_object(
          'batch_id', {sql_lit(batch_id)},
          'business_id', {sql_lit(business_id)},
          'patients_created', {len(patients)},
          'appointments_created', {len(rows_to_import)},
          'video_contexts_created', {video_count},
          'paid_deposits_created', {paid_count},
          'availability_exceptions_created', {len(red_blocks)},
          'email_events_created', 0,
          'email_deliveries_created', 0,
          'pending_deposits_created', 0
        )::text;
        """
    )

    out = run_psql(db_url, "\n".join(sql_parts), app_name="cita-import-apply")
    return json.loads(out.splitlines()[-1])


def undo_import(db_url: str, batch_id: str) -> dict[str, Any]:
    out = run_psql(
        db_url,
        f"select private.undo_spreadsheet_import_batch({sql_lit(batch_id)}::uuid)::text;",
        app_name="cita-import-undo",
    )
    return json.loads(out.splitlines()[-1])


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Importador reversible de planillas mensuales (.xlsx) para Cita Suite.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_ensayo = sub.add_parser("ensayo", help="Analiza la planilla en modo sólo lectura y genera informes privados.")
    p_ensayo.add_argument("--archivo", required=True, type=Path)
    p_ensayo.add_argument("--desde", required=True, help="Fecha de corte YYYY-MM-DD (lunes de arranque)")
    p_ensayo.add_argument("--salida-md", required=True, type=Path)
    p_ensayo.add_argument("--salida-json", required=True, type=Path)
    p_ensayo.add_argument("--leyenda-confirmada", action="store_true")
    p_ensayo.add_argument("--consultorio", help="UUID del consultorio (sólo si se usa --verificar-superposiciones-bd)")
    p_ensayo.add_argument("--verificar-superposiciones-bd", action="store_true")

    p_aplicar = sub.add_parser("aplicar", help="Aplica una importación marcada en una sola transacción.")
    p_aplicar.add_argument("--archivo", required=True, type=Path)
    p_aplicar.add_argument("--desde", required=True, help="Fecha de corte YYYY-MM-DD")
    p_aplicar.add_argument("--consultorio", required=True, help="UUID del consultorio destino")
    p_aplicar.add_argument("--etiqueta", required=True, help="Descripción del lote")
    p_aplicar.add_argument("--confirmar-aplicar", action="store_true", required=True)
    p_aplicar.add_argument("--leyenda-confirmada", action="store_true")
    p_aplicar.add_argument("--omitir-rechazados", action="store_true")
    p_aplicar.add_argument("--monto-sena", type=int, default=None)

    p_deshacer = sub.add_parser("deshacer", help="Revierte atómicamente un lote previamente aplicado.")
    p_deshacer.add_argument("--lote", required=True, help="UUID del lote en private.spreadsheet_import_batches")

    args = parser.parse_args(argv)
    repo_root = Path(__file__).resolve().parent.parent

    if args.cmd == "ensayo":
        cutoff = datetime.date.fromisoformat(args.desde)
        parsed = parse_workbook(args.archivo, cutoff, leyenda_confirmada=args.leyenda_confirmada)
        if args.verificar_superposiciones_bd:
            if not args.consultorio:
                raise SystemExit("--verificar-superposiciones-bd requiere --consultorio <uuid>")
            db_url = load_db_url(repo_root)
            check_db_overlaps(parsed, db_url, args.consultorio)
        write_private_reports(parsed, args.salida_md, args.salida_json)
        # Imprimir únicamente métricas agregadas (CERO datos personales en stdout)
        print(json.dumps(parsed["reconciliation"], ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "aplicar":
        if not args.confirmar_aplicar:
            raise SystemExit("Falta --confirmar-aplicar")
        cutoff = datetime.date.fromisoformat(args.desde)
        parsed = parse_workbook(args.archivo, cutoff, leyenda_confirmada=args.leyenda_confirmada)
        db_url = load_db_url(repo_root)
        result = apply_import(
            parsed,
            db_url,
            args.consultorio,
            args.etiqueta,
            omitir_rechazados=args.omitir_rechazados,
            deposit_amount_override=args.monto_sena,
        )
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0

    if args.cmd == "deshacer":
        db_url = load_db_url(repo_root)
        result = undo_import(db_url, args.lote)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())
