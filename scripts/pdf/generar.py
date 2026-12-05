#!/usr/bin/env python3
"""Genera los PDF y la tarjeta QR de la vertical educativa.

  python3 scripts/pdf/generar.py

- recursos/ficha-instituciones-impulsa-digital.pdf   ← scripts/pdf/ficha.html
- recursos/diagnostico-madurez-digital-institucional.pdf ← reactivos de js/diagnostico-institucional.js
- recursos/qr-instituciones-tarjeta.png              ← tarjeta con el QR a educacion.html

Las cifras de Alfabetización Digital MX se toman de educacion.html (las actualiza
la acción diaria), así que conviene regenerar la ficha de vez en cuando.
Requiere Playwright con Chromium.
"""
import datetime
import json
import os
import re
import tempfile

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
HERE = os.path.join(ROOT, "scripts", "pdf")
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]


def leer(p):
    return open(os.path.join(ROOT, p), encoding="utf-8").read()


def cifras():
    page = leer("educacion.html")
    out = {}
    for k in ("inscripciones", "cursos", "horas"):
        m = re.search(r'data-admx="' + k + r'">([\d,\.]+)<', page)
        out[k] = m.group(1) if m else "—"
    hoy = datetime.date.today()
    out["fecha"] = f"{hoy.day} de {MESES[hoy.month - 1]} de {hoy.year}"
    return out


def reactivos():
    js = leer("js/diagnostico-institucional.js")
    bloque = js[js.index("var DIMS = ["):js.index("var NIVELES")]
    dims = []
    for m in re.finditer(r"\{ id: '(\w)', nombre: '([^']+)', paquete: '([^']+)', items: \[(.*?)\],\s*accion: '([^']+)' \}", bloque, re.S):
        items = re.findall(r"'([^']+)'", m.group(4))
        dims.append({"id": m.group(1), "nombre": m.group(2), "paquete": m.group(3), "items": items, "accion": m.group(5)})
    niveles = []
    bloque_n = js[js.index("var NIVELES = ["):js.index("var ESCALA")]
    for m in re.finditer(r"\{ max: (\d+), nombre: '([^']+)', texto: '([^']+)', paquete: '([^']+)', detalle: '([^']+)' \}", bloque_n):
        niveles.append({"max": int(m.group(1)), "nombre": m.group(2), "texto": m.group(3), "paquete": m.group(4), "detalle": m.group(5)})
    assert len(dims) == 6 and sum(len(d["items"]) for d in dims) == 24 and len(niveles) == 4
    return dims, niveles


def dim_html(d, start):
    filas = []
    for i, t in enumerate(d["items"]):
        filas.append(f'<div class="q"><span>{start + i}. {t}</span><span class="boxes"><span>0</span><span>1</span><span>2</span><span>3</span></span></div>')
    return (f'<div class="dim"><h3><i>{d["id"]}</i>{d["nombre"]}</h3>' + "".join(filas) +
            f'<div class="sub">Subtotal {d["id"]} (máximo 12) <span></span></div></div>')


def top(derecha="Diagnóstico de madurez digital institucional"):
    return ('<div class="top"><img src="../../img/logo-impulsa-completo.png" alt="Impulsa Digital">'
            f'<div class="with">{derecha}</div></div>')


def foot(n, total):
    return f'<div class="foot"><span>Impulsa Digital · Diagnóstico de madurez digital institucional</span><span>{n}/{total}</span></div>'


def diagnostico_html():
    dims, niveles = reactivos()
    T = 5
    p1 = f'''<section class="page">{top()}
  <div><span class="eyebrow">Diagnóstico institucional gratuito · 20 minutos</span>
  <h1 style="margin:8px 0 10px">Diagnóstico de madurez digital institucional</h1>
  <p class="lead">Respóndelo con la dirección y la coordinación académica. Contesta por la institución completa: si algo ocurre solo en un grupo o con un docente, todavía no está consolidado. Marca una casilla por pregunta y suma cada dimensión.</p></div>
  <div class="scale"><div><b>0</b><span>No existe</span>No lo tenemos.</div><div><b>1</b><span>Iniciado</span>Depende de una persona.</div><div><b>2</b><span>Funciona</span>Regular, con mejoras.</div><div><b>3</b><span>Consolidado</span>Se mide y se mantiene.</div></div>
  <p class="small muted">Institución: ______________________________________ &nbsp; Fecha: ______________ &nbsp; Respondió: ______________________</p>
  {dim_html(dims[0], 1)}{dim_html(dims[1], 5)}
  {foot(1, T)}</section>'''
    p2 = f'''<section class="page">{top()}{dim_html(dims[2], 9)}{dim_html(dims[3], 13)}{dim_html(dims[4], 17)}{foot(2, T)}</section>'''
    filas_sub = "".join(f'<tr><td><b>{d["id"]}</b> · {d["nombre"]}</td><td class="box"><span></span></td><td class="muted">{d["paquete"]}</td></tr>' for d in dims)
    rangos = []
    lo = 0
    for n in niveles:
        rangos.append(f'<tr><td><b>{lo} a {n["max"]}</b></td><td><b>{n["nombre"]}</b><br><span class="muted">{n["texto"]}</span></td><td><b>{n["paquete"]}</b><br><span class="muted">{n["detalle"]}</span></td></tr>')
        lo = n["max"] + 1
    p3 = f'''<section class="page">{top()}{dim_html(dims[5], 21)}
  <h2>Tus resultados</h2>
  <table><thead><tr><th>Dimensión</th><th>Subtotal</th><th>Se atiende en</th></tr></thead><tbody>{filas_sub}
  <tr><td><b>Total (máximo 72)</b></td><td class="box"><span></span></td><td></td></tr></tbody></table>
  {foot(3, T)}</section>'''
    p3b = f'''<section class="page">{top()}
  <h2>Tu nivel de madurez</h2>
  <p class="muted">Ubica tu total en esta tabla. El nivel sugerido es por donde conviene empezar.</p>
  <table><thead><tr><th>Total</th><th>Nivel</th><th>Nivel sugerido</th></tr></thead><tbody>{"".join(rangos)}</tbody></table>
  <div class="note">Este diagnóstico es una autoevaluación para ordenar prioridades. No es una auditoría ni una certificación.</div>
  {foot(4, T)}</section>'''
    acciones = "".join(f'<tr><td><b>{d["id"]}</b> · {d["nombre"]}</td><td>{d["accion"]}</td><td class="muted">{d["paquete"]}</td></tr>' for d in dims)
    p4 = f'''<section class="page">{top()}
  <h2>Empieza por tu dimensión más baja</h2>
  <p class="muted">Busca la dimensión con el subtotal más bajo. Esta es una acción sin costo que puedes hacer esta semana.</p>
  <table><thead><tr><th>Dimensión</th><th>Acción sin costo para esta semana</th><th>Se atiende en</th></tr></thead><tbody>{acciones}</tbody></table>
  <h2>Convierte el resultado en un plan</h2>
  <p>Agenda una sesión de resultados gratuita de una hora con la dirección. Después te enviamos una propuesta por escrito con el nivel recomendado, alcance, calendario e inversión, sin compromiso de contratar.</p>
  <div class="card dark contact" style="margin-top:auto">
    <img src="qr-diagnostico.svg" alt="" style="background:#fff;border-radius:8px;padding:4px">
    <div><h3 style="margin-bottom:4px">Hazlo también en línea y obtén tu resultado al instante</h3>
    <p class="muted">impulsadigital.com.mx/diagnostico-institucional.html</p>
    <p>WhatsApp 443 160 1868 · contacto@impulsadigital.com.mx</p></div>
  </div>
  {foot(5, T)}</section>'''
    return ('<!DOCTYPE html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="robots" content="noindex">'
            '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">'
            '<link rel="stylesheet" href="pdf.css"></head><body>' + p1 + p2 + p3 + p3b + p4 + '</body></html>')


TARJETA = '''<!DOCTYPE html><html><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Figtree:wght@400;600&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1050px;height:600px;font-family:Figtree,sans-serif;background:#17153B;color:#fff;display:grid;grid-template-columns:1fr 360px;gap:48px;padding:56px 64px;align-items:center}
.l img{height:78px;background:#fff;border-radius:14px;padding:10px 14px}.l h1{font-family:'Bricolage Grotesque',sans-serif;font-size:44px;line-height:1.08;margin:34px 0 16px}.l p{font-size:22px;color:#C9C7E6}.l b{color:#FDBA74}
.r{background:#fff;border-radius:24px;padding:20px}.r img{width:100%;display:block}</style></head><body>
<div class="l"><img src="../../img/logo-impulsa-completo.png" alt=""><h1>Transformación digital para tu institución educativa</h1><p>Escanea y pide tu <b>diagnóstico institucional gratuito</b>.<br>impulsadigital.com.mx/educacion.html</p></div>
<div class="r"><img src="../../recursos/qr-instituciones.svg" alt=""></div></body></html>'''


def main():
    c = cifras()
    ficha = leer("scripts/pdf/ficha.html")
    for k, v in c.items():
        ficha = ficha.replace("{{" + k + "}}", v)
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nombre, contenido, salida in [
            ("_ficha.html", ficha, "recursos/ficha-instituciones-impulsa-digital.pdf"),
            ("_diagnostico.html", diagnostico_html(), "recursos/diagnostico-madurez-digital-institucional.pdf"),
        ]:
            tmp = os.path.join(HERE, nombre)
            open(tmp, "w", encoding="utf-8").write(contenido)
            pg = b.new_page()
            pg.goto("file://" + tmp, wait_until="networkidle")
            pg.pdf(path=os.path.join(ROOT, salida), format="Letter", print_background=True, prefer_css_page_size=True)
            pg.close()
            os.remove(tmp)
            print("Listo:", salida)
        tmp = os.path.join(HERE, "_tarjeta.html")
        open(tmp, "w", encoding="utf-8").write(TARJETA)
        pg = b.new_page(viewport={"width": 1050, "height": 600}, device_scale_factor=2)
        pg.goto("file://" + tmp, wait_until="networkidle")
        pg.screenshot(path=os.path.join(ROOT, "recursos/qr-instituciones-tarjeta.png"))
        os.remove(tmp)
        print("Listo: recursos/qr-instituciones-tarjeta.png")
        b.close()


if __name__ == "__main__":
    main()
