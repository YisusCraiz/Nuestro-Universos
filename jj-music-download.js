'use strict';

const SONG_DEDICATION='hecho por Jesús para Julissa';
const SONG_ARTIST='JxJ';
const SONG_DEFAULT_COVER='assets/icon-512.png';
let songDownloadInProgress=false;

async function songDownloadBlob(url){
  const response=await fetch(url,{referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('Could not fetch song media');
  return response.blob();
}

async function songCoverJpeg(blob){
  // JPEG covers work in players that cannot display WebP or animated artwork.
  const url=URL.createObjectURL(blob);
  try{
    const image=new Image();
    await new Promise((resolve,reject)=>{
      image.onload=resolve;
      image.onerror=reject;
      image.src=url;
    });
    const scale=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const context=canvas.getContext('2d');
    context.fillStyle='#171424';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(image,0,0,canvas.width,canvas.height);
    return await new Promise((resolve,reject)=>canvas.toBlob(
      jpeg=>jpeg?resolve(jpeg):reject(Error('Could not encode cover')),'image/jpeg',.9
    ));
  }finally{
    URL.revokeObjectURL(url);
  }
}

async function rawSongMp3(blob){
  // Skip existing ID3v2 metadata while keeping the MPEG audio frames byte-for-byte.
  let offset=0;
  while(offset+10<=blob.size){
    const h=new Uint8Array(await blob.slice(offset,offset+10).arrayBuffer());
    if(h[0]!==0x49||h[1]!==0x44||h[2]!==0x33)break;
    if(h[3]<2||h[3]>4||h.subarray(6).some(byte=>byte>127))return null;
    const size=h.subarray(6).reduce((result,byte)=>result*128+byte,0);
    offset+=10+size+(h[3]===4&&(h[5]&16)?10:0);
  }
  const h=new Uint8Array(await blob.slice(offset,offset+4).arrayBuffer());
  const mp3=h.length===4&&h[0]===255&&(h[1]&224)===224
    &&(h[1]&24)!==8&&(h[1]&6)===2&&(h[2]&240)!==240&&(h[2]&12)!==12;
  if(!mp3)return null;
  const tail=blob.size>=offset+128?await blob.slice(-128,-125).text():'';
  return blob.slice(offset,tail==='TAG'?blob.size-128:blob.size);
}

function convertSongMp3(buffer){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('jj-music-download-worker.js?v=1',document.baseURI));
    const timer=setTimeout(()=>finish(new Error('Audio conversion timed out')),180000);
    function finish(error,mp3){
      clearTimeout(timer);
      worker.terminate();
      if(error)reject(error);
      else resolve(new Blob([mp3],{type:'audio/mpeg'}));
    }
    worker.onmessage=({data})=>data.mp3?finish(null,data.mp3):finish(new Error('Audio conversion failed'));
    worker.onerror=()=>finish(new Error('Audio converter could not load'));
    worker.onmessageerror=()=>finish(new Error('Could not receive converted audio'));
    worker.postMessage(buffer,[buffer]);
  });
}

function songId3Unicode(text){
  const buffer=new Uint8Array(2+text.length*2);
  buffer.set([255,254]);
  const view=new DataView(buffer.buffer);
  for(let i=0;i<text.length;i++)view.setUint16(2+i*2,text.charCodeAt(i),true);
  return buffer;
}

function songId3Frame(id,...parts){
  const data=new Blob(parts);
  const header=new Uint8Array(10);
  header.set(new TextEncoder().encode(id));
  new DataView(header.buffer).setUint32(4,data.size);
  return new Blob([header,data]);
}

function tagSongMp3(audio,cover,title){
  const titleFrame=songId3Frame('TIT2',Uint8Array.of(1),songId3Unicode(title));
  const artistFrame=songId3Frame('TPE1',Uint8Array.of(0),SONG_ARTIST);
  const commentFrame=songId3Frame('COMM',Uint8Array.of(1,115,112,97),
    songId3Unicode(''),Uint8Array.of(0,0),songId3Unicode(SONG_DEDICATION));
  const coverFrame=songId3Frame('APIC',Uint8Array.of(0),'image/jpeg',Uint8Array.of(0,3,0),cover);
  const size=titleFrame.size+artistFrame.size+commentFrame.size+coverFrame.size;
  // The ID3v2.3 tag size is sync-safe, while individual frame sizes are ordinary integers.
  const header=Uint8Array.of(73,68,51,3,0,0,(size>>>21)&127,(size>>>14)&127,(size>>>7)&127,size&127);
  return new Blob([header,titleFrame,artistFrame,commentFrame,coverFrame,audio],{type:'audio/mpeg'});
}

// Private ID3v2.4 frames (excluding artwork) from the approved Christmas MP3.
// Bind them to the original upload so lyrics and credits stay out of public source.
const christmasFrames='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';

function songSyncSize(n){
  return Uint8Array.of(n>>>21&127,n>>>14&127,n>>>7&127,n&127);
}

async function christmasSong(audio,mp3,cover){
  const data=Uint8Array.from(atob(christmasFrames),c=>c.charCodeAt(0));
  const digest=await crypto.subtle.digest('SHA-256',await audio.arrayBuffer());
  const key=await crypto.subtle.importKey('raw',digest,'AES-GCM',false,['decrypt']);
  const frames=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
  const picture=new Blob(['\0image/jpeg\0\x03\0',cover]);
  return new Blob(['ID3\x04\0\0',songSyncSize(frames.byteLength+10+picture.size),
    frames,'APIC',songSyncSize(picture.size),'\0\0',picture,mp3],{type:'audio/mpeg'});
}

async function downloadSong(button,post){
  if(post?.kind!=='music'||!post.audio_path||!state.profile||!ensureLive())return;
  if(songDownloadInProgress){
    toast(say('Ya se está preparando una canción.','A song is already being prepared.'));
    return;
  }
  const owner=state.profile.id;
  const current=()=>state.profile?.id===owner&&button.isConnected;
  const special=post.id==='46a00455-82ac-4c0e-8d10-f1d86d98961f';
  const title=special?'Santa, devuélveme a mi novia':String(post.title??'').replace(/\0/g,'').trim()||say('Canción','Song');
  const base=title.replace(/\.(mp3|m4a|wav|ogg|flac)$/i,'').replace(/[<>:"/\\|?*\x00-\x1f]/g,' ')
    .replace(/\s+/g,' ').slice(0,100).trim().replace(/\.+$/,'')||say('Canción','Song');
  const label=button.innerHTML;
  songDownloadInProgress=true;
  button.disabled=true;
  button.setAttribute('aria-busy','true');
  button.textContent=say('Preparando descarga…','Preparing download…');
  try{
    const [audioUrl,coverUrl]=await Promise.all([
      mediaUrl(post.audio_path,true),
      post.image_path?mediaUrl(post.image_path,true):SONG_DEFAULT_COVER
    ]);
    if(!current())return;
    const [audio,cover]=await Promise.all([
      songDownloadBlob(audioUrl),
      songDownloadBlob(coverUrl).then(songCoverJpeg)
    ]);
    if(!current())return;
    const mp3=await rawSongMp3(audio)??await convertSongMp3(await audio.arrayBuffer());
    if(!current())return;
    let file;
    if(special){
      try{file=await christmasSong(audio,mp3,cover);}
      catch{ /* Replaced audio or unavailable Web Crypto: use regular tags. */ }
    }
    if(!current())return;
    const url=URL.createObjectURL(file??tagSongMp3(mp3,cover,title));
    const link=document.createElement('a');
    link.href=url;
    link.download=base+'.mp3';
    document.body.append(link);
    try{link.click();}
    finally{
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    }
  }catch{
    if(current())toast(say('No se pudo preparar la descarga. Inténtalo de nuevo.','Could not prepare the download. Try again.'));
  }finally{
    songDownloadInProgress=false;
    button.disabled=false;
    button.removeAttribute('aria-busy');
    button.innerHTML=label;
  }
}
