const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for (const k of JSON.parse(fs.readFileSync('list.json'))){const svg=fs.readFileSync(k+'.svg','utf8');
const w=k.startsWith('hero')?1600:1200,h=k.startsWith('hero')?1000:900;
await p.setViewportSize({width:w,height:h});await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
await p.screenshot({path:k+'.jpg',type:'jpeg',quality:82,clip:{x:0,y:0,width:w,height:h}});}
await b.close();})();
