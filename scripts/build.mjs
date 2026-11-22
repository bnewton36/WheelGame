import {mkdir,copyFile,cp,readFile} from 'node:fs/promises';
import {validateCatalog} from '../src/engine.js';
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const errors=validateCatalog(catalog);if(errors.length)throw new Error(errors.join('\n'));
await mkdir('dist',{recursive:true});
await copyFile('index.html','dist/index.html');
for(const folder of ['public','src','docs'])await cp(folder,`dist/${folder}`,{recursive:true});
await mkdir('dist/data',{recursive:true});await copyFile('data/catalog.json','dist/data/catalog.json');
console.log('Static game built in dist/. AI portrait requests require the Node server; no secrets are included.');
