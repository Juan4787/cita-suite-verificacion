#!/usr/bin/env python3
"""Genera los dos íconos de las notificaciones del paciente a partir del logo de Cita Suite
(apps/web/static/logo-cita-suite.png), que es un calendario y el ícono de la pestaña de la app:
- notificacion-icono.png, 192 x 192: el logo entero sobre fondo blanco. Es el ícono grande de la notificación;
  sin fondo, el violeta se lee poco sobre la bandeja oscura, y el margen del logo deja el dibujo dentro del
  círculo con que Android recorta ese ícono.
- notificacion-insignia.png, 96 x 96: la silueta del dibujo en blanco sobre fondo transparente, para la barra de
  estado de Android, que sólo usa la transparencia. Se recorta al dibujo y se engruesan los trazos para que se
  lean a 24 dp.
Se corre a mano sólo si cambia el logo (requiere Pillow): python3 -I scripts/generar-iconos-notificacion.py
Decisión de Juan del 2 de diciembre de 2026: plan de ejecución de esa fecha, sección 6.19."""
from pathlib import Path

from PIL import Image, ImageFilter

STATIC = Path(__file__).resolve().parent.parent / 'apps' / 'web' / 'static'
logo = Image.open(STATIC / 'logo-cita-suite.png').convert('RGBA')
if logo.width != logo.height:
    raise SystemExit('El logo tiene que ser cuadrado.')

icon = Image.new('RGBA', logo.size, (255, 255, 255, 255))
icon.alpha_composite(logo)
icon.convert('RGB').resize((192, 192), Image.LANCZOS).save(STATIC / 'notificacion-icono.png', optimize=True)

alpha = logo.getchannel('A')
left, top, right, bottom = alpha.getbbox()
side = round(max(right - left, bottom - top) * 1.08)
center_x, center_y = (left + right) / 2, (top + bottom) / 2
crop = (round(center_x - side / 2), round(center_y - side / 2), round(center_x + side / 2), round(center_y + side / 2))
# A 96 px el trazo exterior mediría unos 3 px y los interiores 1,5 px: engrosados, unos 4 y 2,5 px.
shape = alpha.crop(crop).filter(ImageFilter.MaxFilter(9)).resize((96, 96), Image.LANCZOS)
badge = Image.new('RGBA', (96, 96), (255, 255, 255, 0))
badge.putalpha(shape)
badge.save(STATIC / 'notificacion-insignia.png', optimize=True)
print('notificacion-icono.png y notificacion-insignia.png generados en', STATIC)
