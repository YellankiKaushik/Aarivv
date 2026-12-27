import test from 'node:test';
import assert from 'node:assert/strict';
import {checkPdf} from '../api/sarvam.mjs';
import {multiNoticePdf} from '../scripts/new-test-pdf.mjs';
import {canonicalPageZip} from '../src/page-zip.mjs';
import {previewPages} from '../public/document-preview.mjs';

test('document admission rejects deterministic truncation and structural mutation corpus without native parsing or provider dispatch',()=>{
 const pdf=multiNoticePdf(),eof=pdf.indexOf('%%EOF');assert.equal(checkPdf(pdf).pages,2);let rejected=0;
 for(let end=0;end<eof+5;end+=3){assert.throws(()=>checkPdf(pdf.subarray(0,end)));rejected++;}
 const raw=pdf.toString('latin1');for(const corrupt of [raw.replace('startxref','startxrez'),raw.replace(/startxref\s+\d+/,'startxref\n9999999'),raw.replace('0000000000 65535 f','0000000000 00000 n'),raw+'\n%%EOF']){assert.notEqual(corrupt,raw);assert.throws(()=>checkPdf(Buffer.from(corrupt,'latin1')));rejected++;}
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64'),zip=canonicalPageZip([{format:'png',data:png},{format:'png',data:png}]);assert.equal(previewPages(zip,'zip').length,2);
 for(let end=0;end<zip.length;end++){assert.throws(()=>previewPages(zip.subarray(0,end),'zip'));rejected++;}
 assert.ok(rejected>500);
});
test('direct preview refuses corrupt PNG data and prepared ZIP symlink flags before decoder',()=>{const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64');assert.equal(previewPages(png,'png')[0].width,1);const broken=Buffer.from(png);broken[45]^=1;assert.throws(()=>previewPages(broken,'png'));assert.throws(()=>previewPages(Buffer.concat([png,Buffer.from('trailing')]),'png'));const zip=canonicalPageZip([{format:'png',data:png}]);const e=zip.length-22,central=zip.readUInt32LE(e+16);zip.writeUInt32LE(0xa0000000,central+38);assert.throws(()=>previewPages(zip,'zip'));});
