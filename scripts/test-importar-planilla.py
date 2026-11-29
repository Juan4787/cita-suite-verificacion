#!/usr/bin/env python3
"""Pruebas automáticas 100 % sintéticas para scripts/importar-planilla.py."""

from __future__ import annotations

import datetime
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

import openpyxl
from openpyxl.styles import PatternFill

REPO_ROOT = Path(__file__).resolve().parent.parent
SPEC = importlib.util.spec_from_file_location("importar_planilla", REPO_ROOT / "scripts" / "importar-planilla.py")
assert SPEC and SPEC.loader
MOD = importlib.util.module_from_spec(SPEC)
import sys
sys.modules["importar_planilla"] = MOD
SPEC.loader.exec_module(MOD)


def fill(rgb: str) -> PatternFill:
    return PatternFill(start_color=rgb, end_color=rgb, fill_type="solid")


def build_synthetic_workbook(path: Path) -> None:
    wb = openpyxl.Workbook()
    # ------------------------------------------------------------------
    # Pestaña pasada: NOVIEMBRE 26 (sólo crea fichas, saltea turnos)
    # ------------------------------------------------------------------
    ws_nov = wb.active
    ws_nov.title = "NOVIEMBRE 26"
    ws_nov.cell(5, 2, "LUNES")
    ws_nov.cell(6, 2, 23)
    ws_nov.cell(7, 2, "HORA")
    ws_nov.cell(7, 3, "NOMBRE Y APELLIDO")
    ws_nov.cell(7, 4, "OBRA SOCIAL")
    ws_nov.cell(7, 5, "SEÑA")
    ws_nov.cell(7, 6, "SALDO")

    # Paciente sólo del pasado (debe quedar en fichas_pacientes_unicas)
    ws_nov.cell(8, 2, datetime.time(8, 0))
    ws_nov.cell(8, 3, "Gomez Laura")
    ws_nov.cell(8, 4, "OSDE")
    ws_nov.cell(8, 5, "351-5551100")

    # Paciente recurrente (vuelve en diciembre sin decir "control" -> debe inferir seguimiento)
    ws_nov.cell(9, 2, datetime.time(9, 0))
    ws_nov.cell(9, 3, "Perez Marcos")
    ws_nov.cell(9, 4, "Swiss Medical")
    ws_nov.cell(9, 5, "341-5552200")

    # Variante ortográfica cercana para detectar posible duplicado
    ws_nov.cell(10, 2, datetime.time(10, 30))
    ws_nov.cell(10, 3, "Marcos Perez")
    ws_nov.cell(10, 4, "Particular")

    # ------------------------------------------------------------------
    # Pestaña activa: DICIEMBRE 26 (corte 2026-12-07)
    # ------------------------------------------------------------------
    ws_dec = wb.create_sheet("DICIEMBRE 26")

    # Banda LUNES (col 7 = día 7, col 12 = día 14)
    ws_dec.cell(5, 2, "LUNES")
    ws_dec.cell(6, 7, 7)
    ws_dec.cell(6, 12, 14)
    for c in (7, 12):
        ws_dec.cell(7, c, "HORA")
        ws_dec.cell(7, c + 1, "NOMBRE")
        ws_dec.cell(7, c + 2, "O SOCIAL")
        ws_dec.cell(7, c + 3, "SEÑA")
        ws_dec.cell(7, c + 4, "SALDO")

    # 1. Turno activo primera vez con correo + teléfono (como float de Excel!) + nota amarilla
    ws_dec.cell(8, 7, datetime.time(8, 0))
    c_nom = ws_dec.cell(8, 8, "Alvarez Sofia primera vez sofia.alvarez@example.test")
    c_nom.fill = fill("FFFFFF00")
    ws_dec.cell(8, 9, "IAPOS")
    ws_dec.cell(8, 10, 3425553300.0)

    # 2. Turno activo recurrente (se unifica con Perez Marcos del pasado, sin correo)
    ws_dec.cell(9, 7, datetime.time(9, 0))
    ws_dec.cell(9, 8, "Perez Marcos")
    ws_dec.cell(9, 9, "Swiss Medical")

    # 3. Turno cancelado por texto (debe saltearse)
    ws_dec.cell(10, 7, datetime.time(10, 30))
    ws_dec.cell(10, 8, "Diaz Bruno - CANCELADO")
    ws_dec.cell(10, 9, "Particular")

    # 4. Turno con seña pagada (texto + verde)
    ws_dec.cell(11, 7, datetime.time(11, 30))
    ws_dec.cell(11, 8, "Suarez Elena control")
    ws_dec.cell(11, 9, "Galeno")
    c_sena = ws_dec.cell(11, 10, "PAGADO 40000")
    c_sena.fill = fill("FF00FF00")

    # 5. Superposición interna en 14/12 a las 08:00 (dos filas con misma hora)
    ws_dec.cell(8, 12, datetime.time(8, 0))
    ws_dec.cell(8, 13, "Molina Carla")
    ws_dec.cell(9, 12, datetime.time(8, 0))
    ws_dec.cell(9, 13, "Romero Diego")

    # 6. Celda con color sin confirmar (verde claro B6D7A8) -> debe rechazarse sin leyenda confirmada
    ws_dec.cell(10, 12, datetime.time(10, 30))
    c_unconf = ws_dec.cell(10, 13, "Vega Lucia")
    c_unconf.fill = fill("FFB6D7A8")

    # 7. Celda roja CON texto -> debe rechazarse y figurar en red_text_cells
    ws_dec.cell(11, 12, datetime.time(11, 30))
    c_red_txt = ws_dec.cell(11, 13, "Torres Juan no viene")
    c_red_txt.fill = fill("FFFF0000")

    # Banda MARTES (día 8 -> 2 slots rojos vacíos contiguos 08:00 y 09:00 -> 1 bloqueo 08:00..10:00)
    ws_dec.cell(16, 2, "MARTES")
    ws_dec.cell(17, 7, 8)
    ws_dec.cell(18, 7, "HORA")
    ws_dec.cell(18, 8, "NOMBRE Y APELLIDO")
    ws_dec.cell(18, 9, "OBRA SOCIAL")
    ws_dec.cell(18, 10, "SEÑA")
    ws_dec.cell(18, 11, "SALDO")
    ws_dec.cell(19, 7, datetime.time(8, 0))
    ws_dec.cell(19, 8, None).fill = fill("FFFF0000")
    ws_dec.cell(20, 7, datetime.time(9, 0))
    ws_dec.cell(20, 8, None).fill = fill("FFFF0000")

    # Banda MIERCOLES (día 9 -> 13:00 ONLINE fuera de ventana pública + 16:30 online normal)
    ws_dec.cell(27, 2, "MIERCOLES")
    ws_dec.cell(28, 7, 9)
    ws_dec.cell(29, 7, "HORA")
    ws_dec.cell(29, 8, "NOMBRE")
    ws_dec.cell(29, 9, "O SOCIAL")
    ws_dec.cell(29, 10, "SEÑA")
    ws_dec.cell(29, 11, "SALDO")
    ws_dec.cell(30, 7, datetime.time(13, 0))
    ws_dec.cell(30, 8, "Acosta Nora ONLINE")
    ws_dec.cell(31, 7, datetime.time(16, 30))
    ws_dec.cell(31, 8, "Mendez Paula")

    # Banda VIERNES (día 11 -> viernes suelto)
    ws_dec.cell(49, 2, "VIERNES")
    ws_dec.cell(50, 7, 11)
    ws_dec.cell(51, 7, "HORA")
    ws_dec.cell(51, 8, "NOMBRE Y APELLIDO")
    ws_dec.cell(51, 9, "OBRA SOCIAL")
    ws_dec.cell(51, 10, "SEÑA")
    ws_dec.cell(51, 11, "SALDO")
    ws_dec.cell(52, 7, datetime.time(15, 0))
    ws_dec.cell(52, 8, "Benitez Hugo")

    wb.save(path)


class TestImportarPlanilla(unittest.TestCase):
    def test_ensayo_reconciliacion_y_casos_especiales(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            xlsx = tmp_path / "sintetica.xlsx"
            out_md = tmp_path / "informe.md"
            out_json = tmp_path / "informe.json"
            build_synthetic_workbook(xlsx)

            parsed = MOD.parse_workbook(xlsx, datetime.date(2026, 12, 7), leyenda_confirmada=False)
            MOD.write_private_reports(parsed, out_md, out_json)

            rec = parsed["reconciliation"]
            # 3 en NOV + 11 en DIC = 14 filas totales
            self.assertTrue(rec["cierre_turnos_ok"])
            self.assertEqual(rec["total_turnos_detectados"], 14)
            self.assertEqual(rec["turnos_salteados_pasados"], 3)
            self.assertEqual(rec["turnos_salteados_cancelados"], 2)  # Diaz + Torres ("no viene")
            self.assertEqual(rec["turnos_rechazados"], 3)  # Molina + Romero (overlap) + Vega (color B6D7A8)
            self.assertEqual(rec["turnos_a_importar"], 6)  # Alvarez, Perez, Suarez, Acosta, Mendez, Benitez
            self.assertEqual(rec["fichas_pacientes_unicas"], 13)  # Perez Marcos unificado Nov+Dic
            self.assertEqual(rec["bloqueos_rojos_consolidados"], 1)
            self.assertEqual(rec["celdas_rojas_con_texto"], 1)
            self.assertEqual(rec["superposiciones"], 1)

            # Verificar permisos 0600 en informes privados
            self.assertEqual(out_md.stat().st_mode & 0o777, 0o600)
            self.assertEqual(out_json.stat().st_mode & 0o777, 0o600)
            payload = json.loads(out_json.read_text(encoding="utf-8"))
            self.assertEqual(payload["reconciliation"]["turnos_a_importar"], 6)

    def test_reglas_detalladas_y_reportes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            xlsx = tmp_path / "sintetica2.xlsx"
            out_md = tmp_path / "informe.md"
            out_json = tmp_path / "informe.json"
            build_synthetic_workbook(xlsx)
            # Cambiar celda roja con texto para probar rechazo puro por rojo con texto
            wb = openpyxl.load_workbook(xlsx)
            wb["DICIEMBRE 26"].cell(11, 13, "Torres Juan revisar")
            wb.save(xlsx)

            parsed = MOD.parse_workbook(xlsx, datetime.date(2026, 12, 7), leyenda_confirmada=False)
            MOD.write_private_reports(parsed, out_md, out_json)
            rec = parsed["reconciliation"]

            self.assertTrue(rec["cierre_turnos_ok"])
            self.assertEqual(rec["total_turnos_detectados"], 14)
            self.assertEqual(rec["turnos_salteados_pasados"], 3)
            self.assertEqual(rec["turnos_salteados_cancelados"], 1)  # Diaz Bruno - CANCELADO
            self.assertEqual(rec["turnos_rechazados"], 4)  # Molina, Romero (overlap), Vega (B6D7A8), Torres (rojo con texto)
            self.assertEqual(rec["turnos_a_importar"], 6)  # Alvarez, Perez, Suarez, Acosta, Mendez, Benitez

            # Verificar consolidación de bloqueos rojos (08:00 y 09:00 -> 08:00..10:00)
            self.assertEqual(len(parsed["red_blocks"]), 1)
            rb = parsed["red_blocks"][0]
            self.assertEqual(rb.date, datetime.date(2026, 12, 8))
            self.assertEqual(rb.starts_time, datetime.time(8, 0))
            self.assertEqual(rb.ends_time, datetime.time(10, 0))

            # Verificar posible duplicado por nombre/apellido invertido
            dup_pairs = {(d["name_a"], d["name_b"]) for d in parsed["possible_duplicates"]}
            self.assertTrue(any({"Perez Marcos", "Marcos Perez"} == set(p) for p in dup_pairs))

            # Verificar casos especiales
            sp = parsed["special_cases"]
            self.assertEqual(len(sp["online_fuera_de_ventana"]), 1)
            self.assertEqual(sp["online_fuera_de_ventana"][0]["patient"], "Acosta Nora")
            self.assertEqual(len(sp["viernes_sueltos"]), 1)
            self.assertEqual(sp["viernes_sueltos"][0]["patient"], "Benitez Hugo")
            self.assertEqual(len(sp["senas_pagadas"]), 1)
            self.assertTrue(sp["senas_pagadas"][0]["by_text"])
            self.assertTrue(sp["senas_pagadas"][0]["by_green"])
            self.assertEqual(len(sp["notas_amarillas"]), 1)
            self.assertEqual(len(sp["sin_correo"]), 5)  # todos salvo Alvarez Sofia

            # Verificar tipos de consulta y modalidades inferidas en los 6 turnos a importar
            by_name = {r.clean_name: r for r in parsed["rows"] if r.classification == "importar"}
            self.assertEqual(by_name["Alvarez Sofia"].service_kind, "first")
            self.assertEqual(by_name["Alvarez Sofia"].email, "sofia.alvarez@example.test")
            self.assertEqual(by_name["Alvarez Sofia"].phone_e164, "+5493425553300")
            self.assertEqual(by_name["Perez Marcos"].service_kind, "followup")  # historial en NOV
            self.assertEqual(by_name["Suarez Elena"].service_kind, "followup")
            self.assertEqual(by_name["Acosta Nora"].modality, "video")
            self.assertEqual(by_name["Mendez Paula"].modality, "video")  # miércoles 16:30
            self.assertEqual(by_name["Benitez Hugo"].service_kind, "first")  # sin historial previo

            # Verificar que la paciente sólo del pasado (Gomez Laura) quedó en fichas únicas
            self.assertIn("gomez laura", parsed["patients"])
            self.assertFalse(parsed["patients"]["gomez laura"].has_future_appearance)


if __name__ == "__main__":
    unittest.main()
