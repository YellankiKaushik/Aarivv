// Current documentation generation: derive the public crosswalk only, never overwrite reviewed architecture/evidence.
import {readFileSync,writeFileSync} from 'node:fs';
import {readDocsContract,renderTraceability,renderClosure,docsPaths} from './docs-contract.mjs';
const {trace,scope}=readDocsContract();
for(const [path,generated] of [[docsPaths.index,renderTraceability(trace)],[docsPaths.closure,renderClosure(trace)]]){
 const current=readFileSync(path,'utf8');
 if(current!==generated){if(!process.argv.includes('--write-index'))throw Error('Derived register differs: '+path+'. Run node scripts/generate-docs.mjs --write-index after reviewing the canonical JSON.');writeFileSync(path,generated);}
}
console.log('Preserved reviewed architecture and component evidence; verified '+scope+'. Derived crosswalk and closure register are current.');
