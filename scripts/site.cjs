// Use an explicit allowlist so local files never reach Pages or the download.
const fs = require('node:fs')
const path = require('node:path')
const out = path.join(__dirname, '..', 'dist', 'site')
const root = path.resolve(__dirname,'..')
const files = [
  'index.html','style.css','app.js','core.js','storage.js','words.js',
  'LICENSE','ASSETS.md','THIRD_PARTY_NOTICES.md','Dictionary-LICENSE.txt',
  ...['decode','blackfile','checkmate','survival','tycoon'].map(x=>'games/'+x+'.js'),
  ...fs.readdirSync(path.join(root,'art')).filter(x=>/^[a-z0-9]+\.(jpg|svg)$/.test(x)).map(x=>'art/'+x)
]
if (fs.existsSync(out)) throw Error('Use a clean dist/site directory')
for (const name of files) {
  const target = path.join(out,name)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.copyFileSync(path.join(root,name),target)
}
console.log('Prepared',files.length,'static files')
