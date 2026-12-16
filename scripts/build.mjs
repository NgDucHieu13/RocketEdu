import {readFileSync,writeFileSync,mkdirSync,readdirSync,statSync,existsSync} from 'node:fs';
import {extname} from 'node:path';
import {gzipSync} from 'node:zlib';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const files={};
const siteFiles=[
 'index.html','tieng-anh-ielts.html','lap-trinh.html','tri-tue-nhan-tao.html','robotics.html',
 'style.css','app.js',
 ...readdirSync('assets',{recursive:true}).map(name=>'assets/'+name)
];
for(const item of siteFiles){
 if(!statSync(item).isFile())continue;
 const type=types[extname(item)];
 if(!type)throw Error('Unknown file '+item);
 files['/'+item.replaceAll('\\','/')]=[type,readFileSync(item).toString('base64')];
}
const source=readFileSync('worker/index.js','utf8')+'\nconst files='+JSON.stringify(files)+';\n';
mkdirSync('dist/server',{recursive:true});
mkdirSync('dist/.openai',{recursive:true});
writeFileSync('dist/server/index.js',source);
const manifest='.openai/hosting.json';
writeFileSync('dist/'+manifest,existsSync(manifest)?readFileSync(manifest):'{}');
console.log(Object.keys(files).length+' resources, compressed worker bytes: '+gzipSync(source).length);
