"""Builds an itch.io-ready HTML5 zip of MIX MONSTERS and checks it against
itch.io's HTML5 rules (index.html at the root, relative paths only, at most
1,000 files, 500 MB total, 200 MB per file, paths under 240 characters).

    python3 mix-monsters/tools/build-itch.py
Output: mix-monsters/dist/mix-monsters-itch.zip  (dist/ is not committed)
Upload it on itch.io (Kind of project: HTML), or with butler:
    butler push mix-monsters/dist/itch <user>/mix-monsters:html --userversion 1.1.0
"""
import os, re, shutil, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
STAGE = os.path.join(DIST, 'itch')
SHIP = ['index.html', 'manifest.webmanifest', 'css', 'js', 'fonts', 'icons']  # no tests/tools/README

problems = []
shutil.rmtree(DIST, ignore_errors=True)
os.makedirs(STAGE)
for item in SHIP:
    src = os.path.join(ROOT, item)
    if os.path.isdir(src): shutil.copytree(src, os.path.join(STAGE, item))
    else: shutil.copy2(src, STAGE)

files, total = [], 0
for d, _, fs in os.walk(STAGE):
    for f in fs:
        p = os.path.join(d, f); rel = os.path.relpath(p, STAGE).replace(os.sep, '/')
        size = os.path.getsize(p); total += size; files.append(rel)
        if size > 200 * 1024 * 1024: problems.append(rel + ' is over 200 MB')
        if len(rel) > 240: problems.append(rel + ' path is over 240 characters')

if 'index.html' not in files: problems.append('index.html is not at the root')
if len(files) > 1000: problems.append('%d files (limit 1,000)' % len(files))
if total > 500 * 1024 * 1024: problems.append('over 500 MB in total')

# itch's CDN is case-sensitive and serves the game from a subfolder: every
# local reference must be relative and match a real file exactly.
ref = re.compile(r'''(?:src|href)\s*=\s*["']([^"'#?]+)["']|url\(\s*["']?([^"')]+)["']?\s*\)''')
for rel in files:
    if not rel.endswith(('.html', '.css')): continue
    text = open(os.path.join(STAGE, rel), encoding='utf-8').read()
    base = os.path.dirname(rel)
    for m in ref.finditer(text):
        u = m.group(1) or m.group(2)
        if u.startswith(('data:', 'https://', 'http://', 'mailto:', 'tel:')) or u == '#': continue
        if u.startswith('#'):
            # In-page reference, e.g. url(#grad) to an SVG gradient: the id must exist in a page.
            if not any(re.search(r'''id\s*=\s*["']%s["']''' % re.escape(u[1:]), open(os.path.join(STAGE, h), encoding='utf-8').read()) for h in files if h.endswith('.html')):
                problems.append('%s points to %s, but no page has that id' % (rel, u))
            continue
        if u.startswith('/'): problems.append('%s uses a root path %s (breaks on itch)' % (rel, u)); continue
        target = os.path.normpath(os.path.join(base, u)).replace(os.sep, '/')
        if target not in files: problems.append('%s points to %s, which is not in the build' % (rel, u))
    for m in re.finditer(r'''https?://[^"'\s)]+''', text):
        url = m.group(0)
        if rel == 'index.html' and 'og:image' in text[max(0, m.start() - 60):m.start()]: continue  # share preview tag, not loaded by the game
        if 'w3.org' in url: continue
        problems.append('%s loads an outside address %s' % (rel, url))

zpath = os.path.join(DIST, 'mix-monsters-itch.zip')
with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
    for rel in sorted(files): z.write(os.path.join(STAGE, rel), rel)

print('Files: %d   Size: %.1f MB   Zip: %.1f MB' % (len(files), total / 1048576, os.path.getsize(zpath) / 1048576))
print('Wrote', os.path.relpath(zpath, os.path.dirname(ROOT)))
if problems:
    print('PROBLEMS:'); [print(' -', p) for p in problems]; sys.exit(1)
print('itch.io HTML5 checks: all passed')
