"""Build a separate landscape mini-tool ZIP from the current offline release and its sources."""
import argparse
import base64
import hashlib
import sys
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import zipfile
from PIL import Image

here = Path(__file__).resolve().parent
project = here.parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('output', type=Path)
args = parser.parse_args()
cli = os.environ.get('ESBUILD') or shutil.which('esbuild')
if not cli:
    raise SystemExit('Set ESBUILD to the installed esbuild executable.')
dist = project / 'dist'
bay = project / '地图规划/宁村河湾'
page = (dist / 'index.html').read_text()
uri = re.compile(r'data:([\w.+/-]+);base64,([a-zA-Z0-9+/=]+)')

with tempfile.TemporaryDirectory() as folder:
    site = Path(folder)
    assets = site / 'assets'
    assets.mkdir()
    subprocess.run(['node', here/'bundle.cjs', Path(cli).resolve().parents[1], bay/'步行地图.js', site], check=True)
    def picture(raw):
        with Image.open(io.BytesIO(raw)) as im:
            im.thumbnail((1024, 960), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            im.save(buf, 'WEBP', quality=74, method=5)
            return buf.getvalue()

    script = site / 'game.js'
    code = script.read_text()
    for path in list(assets.iterdir()):
        dest = path.with_suffix('.webp')
        raw = picture(path.read_bytes())
        if path != dest:
            code = code.replace(path.name, dest.name)
            path.unlink()
        dest.write_bytes(raw)
    script.write_text(code)
    def unpack(match):
        kind, encoded = match.groups()
        raw = base64.b64decode(encoded)
        stem = hashlib.sha256(raw).hexdigest()[:16]
        if kind == 'image/svg+xml':
            dest = assets / (stem+'.svg')
            dest.write_bytes(raw)
        elif kind.startswith('image/'):
            dest = assets / (stem+'.webp')
            if not dest.exists():
                dest.write_bytes(picture(raw))
        else:
            raise ValueError(kind)
        return './assets/'+dest.name

    files = json.loads(re.search(r'<script id="assets"[^>]*>(.*?)</script>',page,re.S)[1])
    page = page[:page.index('<script id="assets"')] + '<script src="./platform.js"></script></body></html>'
    page = page.replace('<img src="./龙队合影.jpg"', '<img loading="lazy" src="./龙队合影.jpg"')
    page = page.replace('<figure><img src="data:', '<figure><img loading="lazy" src="data:')
    files = {key:uri.sub(unpack,value) for key,value in files.items() if not key.startswith("./audio/")}
    page = uri.sub(unpack,page)
    page = re.sub(r'(<div id="hint">).*?(</div>)', r'\1长按屏幕拖动摇杆行走\2', page, count=1)
    css = re.search(r'<style>(.*?)</style>',page,re.S)[1]
    page = re.sub(r'<style>.*?</style>', '<link rel="stylesheet" href="./game.css">',page,flags=re.S)
    # Keep viewport units and compact-height layouts in game coordinates.
    css = re.sub(r'([\d.]+)[dsl]?v([wh])',r'calc(\1 * var(--v\2))',css)
    def short_side_rules(match):
        feature,number=match.groups()
        other='width' if feature=='height' else 'height'
        return f'@media (orientation:landscape) and (max-{feature}:{number}px), (orientation:portrait) and (max-{other}:{number}px)'
    css = css.replace('@media(max-width:620px) and (orientation:portrait)','@media not all')
    css = re.sub(r'@media\(max-(width|height):(\d+)px\)',short_side_rules,css)
    css += """
html{overflow:hidden;background:#30271d;--safe-left:env(safe-area-inset-left,0px);--safe-right:env(safe-area-inset-right,0px);--safe-top:env(safe-area-inset-top,0px);--safe-bottom:env(safe-area-inset-bottom,0px)}
body{position:fixed;margin:0;overflow:hidden;overflow:clip;transform-origin:0 0}
#pad{display:none!important}
.floating-stick{position:absolute;z-index:4;width:76px;height:76px;transform:translate(-50%,-50%);pointer-events:none;border:2px solid #f5ddab;border-radius:50%;background:#44332399;box-sizing:border-box}
.floating-stick i{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px;background:#f5dfb2;border:2px solid #765738;box-sizing:border-box;border-radius:50%}
body:not(.performing):not(.talking):not(.inspecting):not(.with-modal)>#hint{
 display:block;position:absolute;left:50%;right:auto;bottom:18px;transform:translateX(-50%);
 z-index:2;font-size:16px;padding:7px 14px;background:#382c20ed;color:#fff2ce;pointer-events:none
}
body.with-modal>#hint{display:none}
.modal-shade{position:fixed;inset:0;background:transparent;pointer-events:auto}
dialog[open]{position:fixed}
#fair-menu,#about,#bag,#settings,#reset-confirm,#village-clock,.cut-reading,.puppet-reading{
 inset:0;margin:auto;height:fit-content;box-sizing:border-box;
 max-width:calc(100 * var(--vw) - 24px);max-height:calc(100 * var(--vh) - 24px);
 overflow:auto;overscroll-behavior:contain
}
#conversation{inset:auto 0 12px;margin:0 auto;max-height:calc(100 * var(--vh) - 24px)}
.settings-heading,.bag-head{position:sticky;top:0;z-index:1;background:inherit}
.settings-heading button,.bag-head button,.bamboo-exit,#cloth-leave,#quit,.cut-reading button,.puppet-reading button{
 min-height:42px;min-width:48px
}
"""
    (site/'game.css').write_text(css)
    (site/'index.html').write_text(page)
    sys.path.insert(0,str(project/'audio-tools'))
    from fair_score import events, BEAT
    score={mode:events(mode) for mode in ('street','dragon','theatre','cut','cloth','river')}
    (site/'platform.js').write_text((here/'platform.js').read_text()+'\ntown.assets='+json.dumps(files)+';\ntown.score='+json.dumps(score,separators=(',',':'))+';town.beat='+str(BEAT)+';\ntown.start();\n')
    (site/'mini_tool.json').write_text('{"is_high_consumption_scene":true}\n')
    licenses={}
    for src,name in [(project/'LICENSE','LICENSE.txt'),(dist/'three.LICENSE','Three-LICENSE.txt'),
                     (project/'LICENSES/original-assets.txt','Original-assets.txt'),
                     (bay/'立体书/纸材质/LICENSE','Papertrails-LICENSE.txt')]:
        licenses[name]=src.read_text()
    (site/'licenses.json').write_text(json.dumps(licenses,ensure_ascii=False,indent=2))
    result = Path(folder).parent / (site.name+'.zip')
    try:
        with zipfile.ZipFile(result,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            for item in sorted(site.rglob('*')):
                if item.is_file():
                    archive.write(item,item.relative_to(site))
        size=result.stat().st_size
        if size>9*1024*1024:
            raise SystemExit(f'{size} bytes exceeds 9 MiB')
        args.output.parent.mkdir(parents=True,exist_ok=True)
        shutil.move(result,args.output)
        print(f'{args.output}: {size:,} bytes ({size/1024**2:.2f} MiB)')
    finally:
        result.unlink(missing_ok=True)
