#!/usr/bin/env python3
"""Draws the ideograms of 12-mallets: Bravura's beaters as plain shapes, and the ones Bravura does not have.

  python3 tools/mallets.py ../../26-syno-web/src/packages/sco/fonts/Bravura.otf

Needs fonttools. SCO draws the same files: after a change, in syno-web, node scripts/sco-mallets.mjs.
A new mallet is one line here and one note in 12-mallets/.
"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

BRAVURA = {
    'malletsoft': 0xE770, 'malletmiddle': 0xE774, 'mallethard': 0xE778, 'malletwood': 0xE77C, 'malletmetal': 0xE7C7,
    'malletyarn': 0xE7A6, 'malletrubber': 0xE7BF, 'malletbell': 0xE784,
    'mallettimpani': 0xE788, 'mallettimpanimiddle': 0xE78C, 'mallettimpanihard': 0xE790, 'mallettimpaniwood': 0xE794, 'malletbassdrum': 0xE798,
    'malletstick': 0xE7D1, 'malletbrush': 0xE7D7, 'mallettriangle': 0xE7D5, 'malletneedle': 0xE7E2, 'malletscraper': 0xE7DD,
    'malletbow': 0xE7DE, 'mallethammer': 0xE7DF, 'mallethand': 0xE7E3, 'malletfinger': 0xE7E4, 'malletnail': 0xE7E6, 'malletfist': 0xE7E5,
}
stroke = lambda d, w, c='#000': f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
# Ours: width, and shapes 100 high. S is the superball of O entrelacamento (ball with an S and its rod); the screw is a threaded rod.
OURS = {
    'malletS': (54, '<circle cx="27" cy="27" r="26" fill="#000"/>' + stroke('M 36 18.5 C 33 11.5 18.5 12 18.5 19.5 C 18.5 28 36.5 25.5 36.5 35 C 36.5 43 20.5 43.5 17.5 35.5', 6.5, '#fff') + '<rect x="24.5" y="53" width="5" height="47" fill="#000"/>'),
    'malletscrew': (30, '<rect x="7.5" y="2.5" width="15" height="95" fill="#fff" stroke="#000" stroke-width="5"/>' + ''.join(f'<line x1="3" y1="{y + 7}" x2="27" y2="{y}" stroke="#000" stroke-width="4.5"/>' for y in range(9, 90, 12))),
}

def main(path):
    font = TTFont(path); glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '12-mallets')
    num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.') or '0'
    drawn = {}
    for key, code in BRAVURA.items():
        g = glyphs[cmap[code]]; b = BoundsPen(glyphs); g.draw(b); x0, y0, x1, y1 = b.bounds
        k = min(100 / (y1 - y0), 100 / (x1 - x0)); w, h = (x1 - x0) * k, (y1 - y0) * k; pen = SVGPathPen(glyphs, ntos=num)
        g.draw(TransformPen(pen, (k, 0, 0, -k, 50 - w / 2 - x0 * k, 50 - h / 2 + y1 * k)))
        drawn[key] = (w, f'<path d="{pen.getCommands()}" fill="#000"/>')
    for key, (w, body) in OURS.items(): drawn[key] = (w, f'<g transform="translate({num(50 - w / 2)} 0)">{body}</g>')
    for key, (w, body) in drawn.items():
        with open(os.path.join(out, key + '.svg'), 'w') as f: f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-width="{num(w)}">{body}</svg>\n')
    print(len(drawn), 'ideograms')

if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
