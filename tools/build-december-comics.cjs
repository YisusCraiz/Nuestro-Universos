'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const base=path.resolve(__dirname,'../assets/december-3-2026');
for(const lang of ['es','en']){
 const dir=path.join(base,'pages-'+lang);fs.mkdirSync(dir,{recursive:true});
 for(const f of fs.readdirSync(dir))if(/^page-\d+\.jpg$/.test(f))fs.unlinkSync(path.join(dir,f));
 const pdf=path.join(base,'comic-'+lang+'.pdf');
 const info=execFileSync('pdfinfo',[pdf],{encoding:'utf8'});
 const count=Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
 if(!Number.isInteger(count)||count<1||count>100)throw Error('Invalid page count '+lang);
 execFileSync('pdftoppm',['-jpeg','-jpegopt','quality=86','-scale-to','1500',pdf,path.join(dir,'page')],{stdio:'inherit'});
 const pages=fs.readdirSync(dir).filter(f=>/^page-\d+\.jpg$/.test(f)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0])).map(f=>'pages-'+lang+'/'+f);
 if(pages.length!==count||pages.some(f=>fs.statSync(path.join(base,f)).size<1000))throw Error('Missing pages '+lang);
 fs.writeFileSync(path.join(base,'pages-'+lang+'.json'),JSON.stringify(pages));
 const es=lang==='es',title=es?'La calidez que quería darte':'The Warmth I Wanted to Give You';
 const body=pages.map((f,i)=>'<figure><img src="'+f+'" alt="'+(es?'Página ':'Page ')+(i+1)+'" loading="'+(i<2?'eager':'lazy')+'" decoding="async"><figcaption>'+(i+1)+' / '+count+'</figcaption></figure>').join('');
 fs.writeFileSync(path.join(base,'read-'+lang+'.html'),'<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>body{background:#241725;color:#ffe9cf;font:16px system-ui,sans-serif;margin:0;padding:16px;text-align:center}main{max-width:780px;margin:auto}h1{font-size:clamp(22px,5vw,34px)}a{display:inline-block;margin:5px;padding:10px 16px;border:1px solid #cfa16b;border-radius:10px;color:#ffe9cf}figure{margin:16px 0}img{display:block;width:100%;height:auto;border-radius:8px}figcaption{padding:8px}</style><main><h1>'+title+'</h1><p>JxJ · December 3 · '+count+' '+(es?'páginas':'pages')+'</p><a href="comic-'+lang+'.pdf" download>'+(es?'Descargar PDF':'Download PDF')+'</a><a href="../../">'+(es?'Volver al universo':'Back to our universe')+'</a>'+body+'</main></html>');
 process.stdout.write(lang+': '+count+' pages rendered and verified\n');
}
