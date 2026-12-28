#!/usr/bin/env python3
"""Turns the drawings of syno-web's scripts/dispomat-draw.ts into plain shapes and crops them.

  python3 tools/outline.py ../../26-syno-web/src/packages/sco/fonts

Needs fonttools (pip install fonttools). Reads and rewrites previews/*.svg and the electronics of 30-el/.
Text in SCO's own fonts becomes paths: an SVG used as a picture cannot load a font. A sign of 30-el is a symbol of a legend,
so all its text becomes paths; in a preview the letters in Helvetica or Courier stay text.
"""
import glob, os, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

fonts = sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILES = {'ScoBravura': 'Bravura.otf', 'ScoText': 'LibertinusSerif-Regular.otf', 'ScoWords': 'IBMPlexMono-TextItalic.otf', 'Courier New': 'IBMPlexMono-TextItalic.otf', 'Helvetica Neue': 'IBMPlexMono-TextItalic.otf'}
loaded = {}
def font(name):
    if name not in loaded:
        f = TTFont(os.path.join(fonts, FILES[name])); loaded[name] = (f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    return loaded[name]
num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.') or '0'
attrs = lambda s: dict(re.findall(r'([\w:-]+)="([^"]*)"', s))
unescape = lambda s: re.sub(r'&#x([\da-fA-F]+);', lambda m: chr(int(m[1], 16)), s).replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"').replace('&amp;', '&')

def paths(a, text):
    size = float(a['font-size']); family = a['font-family'].split(',')[0]; signs = []
    for c in text:
        # A letter its own font does not have comes from the next one that has it.
        own = next(((g, cmap[ord(c)], size / em) for g, cmap, em in map(font, [family, 'ScoText', 'ScoBravura']) if ord(c) in cmap), None)
        if not own: return None
        signs.append(own)
    wide = sum(g[n].width * k for g, n, k in signs)
    x = float(a.get('x', 0)) - (wide if a.get('text-anchor') == 'end' else wide / 2 if a.get('text-anchor') == 'middle' else 0); y = float(a.get('y', 0)); d = ''
    for glyphs, n, k in signs:
        pen = SVGPathPen(glyphs, ntos=num); glyphs[n].draw(TransformPen(pen, (k, 0, 0, -k, x, y))); d += pen.getCommands(); x += glyphs[n].width * k
    return d and f'<path d="{d}" fill="{a.get("fill", "#000")}"' + (f' transform="{a["transform"]}"' if 'transform' in a else '') + '/>'

def bounds(body):
    box = [1e9, 1e9, -1e9, -1e9]; at = [(0, 0)]
    def add(x0, y0, x1, y1, w=0):
        dx, dy = at[-1]; box[0] = min(box[0], x0 + dx - w); box[1] = min(box[1], y0 + dy - w); box[2] = max(box[2], x1 + dx + w); box[3] = max(box[3], y1 + dy + w)
    for close, tag, rest in re.findall(r'<(/?)(\w+)([^>]*)>', body):
        if tag == 'g':
            if close: at.pop()
            else:
                m = re.search(r'translate\(([-\d.]+)[ ,]+([-\d.]+)\)', rest); at.append((at[-1][0] + float(m[1]), at[-1][1] + float(m[2])) if m else at[-1])
            continue
        if close: continue
        a = attrs(rest); w = float(a.get('stroke-width', 1)) / 2 if a.get('stroke', 'none') != 'none' else 0; v = lambda k: float(a.get(k, 0))
        if tag == 'path':
            pen = BoundsPen(None); parse_path(a['d'], pen)
            if pen.bounds: add(*pen.bounds, w)
        elif tag == 'rect': add(v('x'), v('y'), v('x') + v('width'), v('y') + v('height'), w)
        elif tag == 'circle': add(v('cx') - v('r'), v('cy') - v('r'), v('cx') + v('r'), v('cy') + v('r'), w)
        elif tag == 'line': add(min(v('x1'), v('x2')), min(v('y1'), v('y2')), max(v('x1'), v('x2')), max(v('y1'), v('y2')), w)
        elif tag in ('polygon', 'polyline'):
            p = [float(n) for n in re.findall(r'-?[\d.]+', a['points'])]; add(min(p[::2]), min(p[1::2]), max(p[::2]), max(p[1::2]), w)
        elif tag == 'text':
            s = v('font-size'); n = s * 0.62 * 3; left = v('x') - (n if a.get('text-anchor') == 'end' else n / 2 if a.get('text-anchor') == 'middle' else 0); add(left, v('y') - s * 0.8, left + n, v('y') + s * 0.25)
    return box

done = 0
for f in sorted(glob.glob(os.path.join(root, 'previews', '*.svg')) + glob.glob(os.path.join(root, '30-el', '*.svg'))):
    s = open(f, encoding='utf8').read(); body = re.search(r'<svg[^>]*>(.*)</svg>', s, re.S)[1]; sign = '/30-el/' in f.replace(os.sep, '/')
    def text(m):
        a = attrs(m[1]); family = a.get('font-family', '').split(',')[0]
        return (paths(a, unescape(re.sub(r'<[^>]*>', '', m[2]))) if family in FILES and (sign or family.startswith('Sco')) else None) or m[0]
    body = re.sub(r'<text([^>]*)>(.*?)</text>', text, body, flags=re.S)
    # Marks for SCO's playhead and tests say nothing here.
    body = re.sub(r' (?:data-[\w-]+|class)="[^"]*"', '', body)
    if sign and '<text' in body: sys.exit(f'{f}: no font has every letter of {re.findall(r">([^<]*)</text>", body)}')
    x0, y0, x1, y1 = bounds(body); m = 6
    if x1 <= x0: sys.exit(f'{f}: empty')
    w, h = x1 - x0 + 2 * m, y1 - y0 + 2 * m
    open(f, 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{num(x0 - m)} {num(y0 - m)} {num(w)} {num(h)}">{body}</svg>\n'); done += 1
print(f'{done} drawings')
