#!/usr/bin/env python3
"""Inline every local asset into one portable HTML file (v2 framework)."""
import base64
import mimetypes
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'Bareeda-Shareholder-Portal-v2.html')

MIMES = {
    '.ttf': 'font/ttf',
    '.woff2': 'font/woff2',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
}


def data_uri(path):
    ext = os.path.splitext(path)[1].lower()
    mime = MIMES.get(ext) or mimetypes.guess_type(path)[0] or 'application/octet-stream'
    with open(path, 'rb') as fh:
        raw = fh.read()
    return 'data:%s;base64,%s' % (mime, base64.b64encode(raw).decode('ascii'))


html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

css = open(os.path.join(ROOT, 'assets', 'styles.css'), encoding='utf-8').read()
# The overview investor deck ships as its own stylesheet and script.
css += '\n' + open(os.path.join(ROOT, 'assets', 'overview.css'), encoding='utf-8').read()
html = html.replace('\n<link rel="stylesheet" href="assets/overview.css">', '')
for folder in ('fonts', 'img'):
    d = os.path.join(ROOT, 'assets', folder)
    if not os.path.isdir(d):
        continue
    for name in os.listdir(d):
        p = os.path.join(d, name)
        if os.path.isfile(p):
            css = css.replace("url('%s/%s')" % (folder, name), 'url(%s)' % data_uri(p))
            css = css.replace('url("%s/%s")' % (folder, name), 'url(%s)' % data_uri(p))
html = html.replace('<link rel="stylesheet" href="assets/styles.css">',
                    '<style>\n%s\n</style>' % css)

js = ''
for name in ('data.js', 'app.js'):
    js += open(os.path.join(ROOT, 'assets', name), encoding='utf-8').read() + '\n'
html = html.replace('<script src="assets/data.js"></script>\n<script src="assets/app.js"></script>',
                    '<script>\n%s\n</script>' % js)
deck_js = open(os.path.join(ROOT, 'assets', 'overview.js'), encoding='utf-8').read()
html = html.replace('<script src="assets/overview.js"></script>', '<script>\n%s\n</script>' % deck_js)

for rel in set(re.findall(r'(?:src|href)="(assets/[^"]+)"', html)):
    p = os.path.join(ROOT, rel.replace('/', os.sep))
    if os.path.isfile(p):
        html = html.replace(rel, data_uri(p))

# Also inline any remaining assets/img or assets/fonts references in JS/HTML strings
for m in set(re.findall(r"['\"]((?:assets/(?:img|fonts)/)[^'\"]+)['\"]", html)):
    p = os.path.join(ROOT, m.replace('/', os.sep))
    if os.path.isfile(p):
        du = data_uri(p)
        html = html.replace("'" + m + "'", "'" + du + "'")
        html = html.replace('"' + m + '"', '"' + du + '"')

with open(OUT, 'w', encoding='utf-8') as fh:
    fh.write(html)
print('Built %s (%.2f MB)' % (OUT, os.path.getsize(OUT) / 1024 / 1024))
