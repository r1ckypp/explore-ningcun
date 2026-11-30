const fs = require('fs');
const path = require('path');
const [modulePath, entry, output] = process.argv.slice(2);
const esbuild = require(modulePath);
esbuild.build({
  entryPoints: [entry], outfile: path.join(output, 'game.js'), bundle: true, minify: true,
  format: 'iife', target: 'es2017', assetNames: 'assets/[hash]',
  loader: {'.png':'file','.jpg':'file','.webp':'file','.svg':'text'},
  define: {NINGCUN_TOUCH:'town',innerWidth:'town.width',innerHeight:'town.height',localStorage:'town.storage'},
  plugins: [{name:'touch-stage',setup(build){
    build.onLoad({filter:/\.js$/}, ({path: file}) => {
      if (path.basename(file)==='soundscape.js') return {contents:fs.readFileSync(path.join(__dirname,'sound.js'),'utf8')};
      if (/three[.]/.test(path.basename(file))) return;
      let source = fs.readFileSync(file,'utf8')
        .replace(/\be\.clientX\b/g,'town.x(e)').replace(/\be\.clientY\b/g,'town.y(e)')
        .replace(/([\w.]+)\.getBoundingClientRect\(\)/g,'town.rect($1)')
        .replace("JSON.parse($('assets').textContent)",'town.assets');
      return {contents:source,resolveDir:path.dirname(file)};
    });
  }}]
}).catch(()=>process.exit(1));
