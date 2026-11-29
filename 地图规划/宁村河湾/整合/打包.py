"""Build the offline game with Pillow and the esbuild CLI (ESBUILD may point to it)."""
import base64
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from PIL import Image

here = Path(__file__).resolve().parent
bay = here.parent
project = bay.parents[1]
dist = project / 'dist'
fair = project / '美术素材' / '庙会'
assets = {}

def data(mime, raw):
    return f'data:{mime};base64,' + base64.b64encode(raw).decode('ascii')

def picture(path):
    with Image.open(path) as image:
        buf = io.BytesIO()
        image.save(buf, 'WEBP', quality=86, method=4)
        return buf.getvalue()

for pattern, mime in [('audio/*.mp3','audio/mpeg'),('villagers/*.svg','image/svg+xml'),('keepsakes/*.svg','image/svg+xml')]:
    for path in dist.glob(pattern):
        if mime == 'audio/mpeg' and path.stem in {'look','remember','frame','cloth-call'}:
            continue
        assets['./'+path.relative_to(dist).as_posix()] = data(mime,path.read_bytes())
pieces = ['objects/'+s for s in ['stage','bridge','shop','cart','ground']] + ['locals/'+s for s in ['elder','child','vendor','mother','phone']] + ['visitor2','head','tail','segment'] + ['dancer'+str(i) for i in range(4)]
for name in pieces:
    key = 'street-art/'+name+'.png'
    assets[key] = data('image/webp',picture(fair/key))

with tempfile.TemporaryDirectory() as temp:
    temp = Path(temp)
    # Keep illustration alpha and the original pixel registrations in the embedded textures.
    for group in ['建筑','树木']:
        for path in (project/'美术素材'/group).glob('*.png'):
            (temp/(path.stem+'.webp')).write_bytes(picture(path))
    cli = os.getenv('ESBUILD') or shutil.which('esbuild')
    if not cli:
        raise SystemExit('Set ESBUILD to the installed esbuild executable.')
    module = Path(cli).resolve().parents[1]
    script = """const fs=require('fs'),path=require('path'),esbuild=require(process.argv[1]);
    esbuild.build({entryPoints:['步行地图.js'],bundle:true,minify:true,outfile:process.argv[2]+'/runtime.js',
      loader:{'.svg':'text','.webp':'dataurl','.jpg':'dataurl'},plugins:[{name:'paper-art',setup(b){
      b.onLoad({filter:/card_albedo[.]png$/},a=>({contents:fs.readFileSync(a.path),loader:'dataurl'}));
      b.onLoad({filter:/\\.png$/},a=>({contents:'export default '+JSON.stringify('data:image/webp;base64,'+fs.readFileSync(path.join(process.argv[2],path.parse(a.path).name+'.webp')).toString('base64')),loader:'js'}))
    }}]}).catch(()=>process.exit(1));"""
    subprocess.run(['node','-e',script,str(module),str(temp)],cwd=bay,check=True)
    runtime = (temp/'runtime.js').read_text().replace('</script','<\\/script')

style = (dist/'style.css').read_text()
style += next(line for line in (fair/'fair-scenes.css').read_text().splitlines() if line.startswith('.activity{')).replace("url('street-art/objects/ground.png')","url("+assets['street-art/objects/ground.png']+")")
style += (here/'河湾界面.css').read_text()
page = (here/'游戏页面.html').read_text().replace('<link rel="stylesheet" href="./style.css">','<style>'+style+'</style>')
page = page.replace('./龙队合影.jpg',data('image/jpeg',(dist/'龙队合影.jpg').read_bytes()))
page = page.replace('<!-- runtime -->','<script id="assets" type="application/json">'+json.dumps(assets)+'</script><script>'+runtime+'</script>')
(dist/'index.html').write_text(page)
