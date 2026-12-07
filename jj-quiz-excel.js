// Read the first worksheet of the Wayground bilingual quiz workbooks in the browser.
async function readJxJWorkbook(file) {
  if (!file || file.size > 3000000) throw Error('Workbook size');
  const bytes = new Uint8Array(await file.arrayBuffer()), data = new DataView(bytes.buffer);
  const word = n => data.getUint16(n,true), long = n => data.getUint32(n,true);
  const decoder = new TextDecoder();
  let end = bytes.length-22;
  while(end>=0 && long(end)!==0x06054b50) end--;
  if(end<0) throw Error('Invalid ZIP');
  const entries = new Map();
  let pos=long(end+16);
  for(let i=0;i<word(end+10);i++){
    if(long(pos)!==0x02014b50)throw Error('Invalid directory');
    const name=decoder.decode(bytes.slice(pos+46,pos+46+word(pos+28)));
    entries.set(name,{method:word(pos+10),size:long(pos+20),raw:long(pos+24),offset:long(pos+42)});
    pos+=46+word(pos+28)+word(pos+30)+word(pos+32);
  }
  async function xml(name){
    const e=entries.get(name);if(!e || e.raw>3000000)throw Error('Invalid worksheet');
    const start=e.offset+30+word(e.offset+26)+word(e.offset+28);
    let blob=new Blob([bytes.slice(start,start+e.size)]);
    if(e.method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
    else if(e.method!==0)throw Error('Unsupported compression');
    const doc=new DOMParser().parseFromString(await blob.text(),'application/xml');
    if(doc.querySelector('parsererror'))throw Error('Invalid XML');return doc;
  }
  const shared=entries.has('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),n=>n.textContent):[];
  const rows=Array.from((await xml('xl/worksheets/sheet1.xml')).querySelectorAll('row'),row=>{
    const cells={};for(const c of row.querySelectorAll('c')){
      const col=c.getAttribute('r').replace(/\d+/g,''), value=c.querySelector('v')?.textContent;
      cells[col]=c.getAttribute('t')==='s'?shared[Number(value)]:c.querySelector('is')?.textContent??value??'';
    }return cells;
  });
  if(rows.shift()?.A!=='Question Text'||rows.length!==50)throw Error('Expected 50 Wayground questions');
  return rows;
}
