// Strict fixture validation shared by local and protected-preview operator commands.
import {checkPng,checkPdf} from '../api/sarvam.mjs';
import {admitJpeg,admitTiff} from '../src/image-admission.mjs';
import {readPageZip} from '../src/page-zip.mjs';
export function documentFixture(file){const name=String(file||'').toLowerCase();if(name.endsWith('.pdf'))return {format:'pdf',ext:'.pdf',validate:checkPdf};if(name.endsWith('.png'))return {format:'png',ext:'.png',validate:checkPng};if(name.endsWith('.zip'))return {format:'zip',ext:'.zip',validate:b=>readPageZip(b,(data,kind)=>kind==='png'?checkPng(data):admitJpeg(data))};if(name.endsWith('.jpg')||name.endsWith('.jpeg'))return {format:'jpg',ext:name.endsWith('.jpeg')?'.jpeg':'.jpg',validate:admitJpeg};if(name.endsWith('.tiff')||name.endsWith('.tif'))return {format:'tiff',ext:name.endsWith('.tiff')?'.tiff':'.tif',validate:admitTiff};throw Error('Choose an admitted PDF, PNG, JPEG, TIFF or page ZIP fixture.');}
