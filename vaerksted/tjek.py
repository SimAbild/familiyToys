"""Prøver Claudes tegninger eller manuskript med de samme regler, som appen bruger.

  python3 vaerksted/tjek.py figur <mappe>        side.svg, forfra.svg, skraat.svg og bagfra.svg -> <mappe>/ark.png
  python3 vaerksted/tjek.py film <fil.json> <navn> [navn ...]    -> film.png ved siden af filen
"""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Error, sync_playwright

REPO = Path(__file__).resolve().parent.parent
# Browseren vil ikke hente moduler direkte fra disken, så filerne gives til den under en adresse, der ikke findes.
ADRESSE = "http://legetoejsfilm.test"
MAKS_BILLEDER = 16
FOER_TRINNET_SLUTTER = 0.6


def giv_fil(rute):
    fil = REPO / urlparse(rute.request.url).path.lstrip("/")
    if fil.is_file():
        rute.fulfill(path=fil)
    else:
        rute.fulfill(status=404)


def aabn_vaerksted(browser):
    side = browser.new_page(viewport={"width": 1600, "height": 1200})
    side.route(f"{ADRESSE}/**", giv_fil)
    side.goto(f"{ADRESSE}/vaerksted/tjek.html")
    side.wait_for_function("window.vaerksted")
    return side


def tjek_figur(side, mappe):
    vinkler = side.evaluate("vaerksted.vinkler")
    kilder = {v: (mappe / f"{v}.svg").read_text() for v in vinkler if (mappe / f"{v}.svg").exists()}
    if not kilder:
        sys.exit(f"AFVIST: Ingen tegninger i {mappe}")
    for vinkel, kilde in kilder.items():
        dele = side.evaluate("([kilde, vinkel]) => vaerksted.navnePaaDele(kilde, vinkel)", [kilde, vinkel])
        print(f"{vinkel}: ok, {len(kilde)} tegn, dele: {', '.join(dele)}")
    side.evaluate("kilder => vaerksted.visTegninger(kilder)", kilder)
    gem_ark(side, mappe / "ark.png")


def tjek_film(side, fil, navne):
    film = side.evaluate("([manuskript, navne]) => vaerksted.planlaeg(manuskript, navne)", [json.loads(fil.read_text()), navne])
    print(json.dumps({"varighed": film["varighed"], "rent manuskript": film["manuskript"]}, ensure_ascii=False))
    tidspunkter = [max(0, slut - FOER_TRINNET_SLUTTER) for slut in film["trinslut"][:MAKS_BILLEDER]]
    billeder = [side.evaluate("tid => vaerksted.billedeVed(tid)", tid) for tid in tidspunkter]
    vis_billeder(side, billeder)
    gem_ark(side, fil.with_suffix(".png"))


def vis_billeder(side, billeder):
    halv = [b.replace('width="800" height="600"', 'width="400" height="300"', 1) for b in billeder]
    felter = "".join(f'<div style="width:400px;height:300px;float:left">{b}</div>' for b in halv)
    side.evaluate("html => { document.body.innerHTML = `<div id=ark style='width:1600px;overflow:hidden'>${html}</div>`; }", felter)


def gem_ark(side, fil):
    side.locator("#ark").screenshot(path=fil)
    print(f"Se {fil}")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
        side = aabn_vaerksted(browser)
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
