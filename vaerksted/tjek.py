"""Prøver Claudes tegninger eller manuskript med de samme regler, som appen bruger.

  python3 vaerksted/tjek.py figur <mappe>        side.svg, forfra.svg, skraat.svg og bagfra.svg -> <mappe>/ark.png
  python3 vaerksted/tjek.py film <fil.json> <navn> [navn ...]    -> film.png ved siden af filen
"""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import Error, sync_playwright

VINKLER = ("forfra", "skraat", "side", "bagfra")
SIDE = (Path(__file__).parent / "tjek.html").resolve().as_uri()


def tjek_figur(side, mappe):
    kilder = {v: (mappe / f"{v}.svg").read_text() for v in VINKLER if (mappe / f"{v}.svg").exists()}
    for vinkel, kilde in kilder.items():
        dele = side.evaluate("([v, k]) => visTegninger({[v]: k})", [vinkel, kilde])
        print(f"{vinkel}: ok, {len(kilde)} tegn, dele: {', '.join(dele[vinkel])}")
        side.goto(SIDE)
    side.evaluate("k => visTegninger(k)", kilder)
    side.locator("#ark").screenshot(path=mappe / "ark.png")
    print(f"Se {mappe / 'ark.png'}")


def tjek_film(side, fil, navne):
    svar = side.evaluate("([m, n]) => visFilm(m, n)", [json.loads(fil.read_text()), navne])
    print(json.dumps({"varighed": svar["varighed"], "rent manuskript": svar["rent"]}, ensure_ascii=False))
    billeder = []
    for tid in svar["trin"][:16]:
        side.evaluate("t => visTidspunkt(t)", max(0, tid - 0.6))
        billeder.append(side.evaluate("document.getElementById('scene').outerHTML"))
    felter = "".join(f'<div style="width:400px;height:300px;float:left">{b.replace("800\" height=\"600", "400\" height=\"300")}</div>' for b in billeder)
    side.evaluate("h => { document.body.innerHTML = `<div id=ark style='width:1600px;overflow:hidden'>${h}</div>`; }", felter)
    side.locator("#ark").screenshot(path=fil.with_suffix(".png"))
    print(f"Se {fil.with_suffix('.png')}")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
        side = browser.new_page(viewport={"width": 1600, "height": 1200})
        side.goto(SIDE)
        try:
            if sys.argv[1] == "figur":
                tjek_figur(side, Path(sys.argv[2]))
            else:
                tjek_film(side, Path(sys.argv[2]), sys.argv[3:])
        except Error as fejl:
            sys.exit(f"AFVIST: {fejl.message.splitlines()[0]}")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
