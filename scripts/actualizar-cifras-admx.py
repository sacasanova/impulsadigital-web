#!/usr/bin/env python3
"""Actualiza en educacion.html las cifras de Alfabetización Digital MX.

Lee la página de inicio de alfabetizaciondigital.mx, toma «Inscripciones totales»,
«Cursos en catálogo» y «Horas de contenido», y reemplaza los números de los
elementos con data-admx="inscripciones|cursos|horas". Lo ejecuta cada día la
acción .github/workflows/cifras-admx.yml.

Si la página no responde o no se encuentra una cifra, no cambia nada.
Nunca baja el número de inscripciones (protege contra lecturas en 0).
"""
import html
import re
import sys
import urllib.request

URL = "https://www.alfabetizaciondigital.mx/"
PAGE = "educacion.html"
LABELS = {
    "inscripciones": r"Inscripciones totales",
    "cursos": r"Cursos en cat[aá]logo",
    "horas": r"Horas de contenido",
}


def leer_cifras():
    req = urllib.request.Request(URL, headers={"User-Agent": "impulsadigital-cifras/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        raw = r.read().decode("utf-8", "replace")
    texto = html.unescape(re.sub(r"<[^>]+>", " ", raw))
    texto = re.sub(r"\s+", " ", texto)
    cifras = {}
    for clave, etiqueta in LABELS.items():
        m = re.search(r"(\d[\d,\.]*)\s*\+?\s*" + etiqueta, texto, re.I)
        if m:
            cifras[clave] = int(re.sub(r"[^\d]", "", m.group(1)))
    return cifras


def main():
    try:
        cifras = leer_cifras()
    except Exception as e:  # sin red o sitio caído: no tocar nada
        print(f"No se pudo leer {URL}: {e}")
        return 0
    if not cifras:
        print("No se encontraron cifras; sin cambios.")
        return 0
    page = open(PAGE, encoding="utf-8").read()
    nuevo = page
    for clave, valor in cifras.items():
        patron = re.compile(r'(data-admx="' + clave + r'">)([\d,\.]+)(<)')
        m = patron.search(nuevo)
        if not m or valor <= 0:
            continue
        actual = int(re.sub(r"[^\d]", "", m.group(2)))
        if clave == "inscripciones" and valor < actual:
            print(f"inscripciones bajó de {actual} a {valor}; se conserva {actual}.")
            continue
        texto = f"{valor:,}"
        nuevo = patron.sub(lambda mm: mm.group(1) + texto + mm.group(3), nuevo, count=1)
        print(f"{clave}: {actual} -> {valor}")
    if nuevo != page:
        open(PAGE, "w", encoding="utf-8").write(nuevo)
        print("educacion.html actualizado.")
    else:
        print("Sin cambios.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
