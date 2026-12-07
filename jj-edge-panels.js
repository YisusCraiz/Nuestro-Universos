'use strict';

function fitEdgePanel(panel){
 const header=panel.querySelector('header');
 const viewport=window.visualViewport;
 let position=null,drag=null,frame=0;

 const setStyle=(key,value)=>{if(panel.style.getPropertyValue(key)!==value)panel.style.setProperty(key,value);};
 const px=(v)=>Number.parseFloat(v)||0;
 function layout(){
  if(panel.hidden){position=null;return;}
  const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
  const width=viewport?.width||window.innerWidth,height=viewport?.height||window.innerHeight;
  setStyle('--edge-view-width',width+'px');
  setStyle('--edge-view-height',height+'px');
  setStyle('--edge-view-right',Math.max(0,window.innerWidth-x-width)+'px');
  setStyle('--edge-view-bottom',Math.max(0,window.innerHeight-y-height)+'px');
  panel.classList.toggle('edge-compact',height<420);
  if(position){
   const bounds=getComputedStyle(panel);
   const left=x+px(bounds.getPropertyValue('--edge-safe-left'));
   const top=y+px(bounds.getPropertyValue('--edge-safe-top'));
   const right=x+width-px(bounds.getPropertyValue('--edge-safe-right'));
   const bottom=y+height-px(bounds.getPropertyValue('--edge-safe-bottom'));
   setStyle('left',Math.max(left,Math.min(position.x,right-panel.offsetWidth))+'px');
   setStyle('top',Math.max(top,Math.min(position.y,bottom-panel.offsetHeight))+'px');
   setStyle('right','auto');
   setStyle('bottom','auto');
  }
  const focused=document.activeElement;
  if(panel.classList.contains('edge-compact')&&focused?.matches('textarea')&&panel.contains(focused)){
   const bottom=panel.getBoundingClientRect().bottom;
   const fieldBottom=focused.getBoundingClientRect().bottom;
   if(fieldBottom>bottom)panel.scrollTop+=fieldBottom-bottom+8;
  }
 }

 function schedule(){
  if(frame||panel.hidden)return;
  frame=requestAnimationFrame(()=>{frame=0;layout();});
 }
 function reset(){
  if(!panel.hidden){layout();return;}
  position=null;
  drag=null;
  for(const side of ['top','right','bottom','left'])panel.style.removeProperty(side);
 }

 header.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  const rect=panel.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};
  header.setPointerCapture(e.pointerId);
 });
 header.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  position={x:drag.left+e.clientX-drag.x,y:drag.top+e.clientY-drag.y};
  layout();
 });
 header.addEventListener('lostpointercapture',()=>{drag=null;});
 window.addEventListener('resize',schedule);
 viewport?.addEventListener('resize',schedule);
 viewport?.addEventListener('scroll',schedule);
 if(typeof ResizeObserver==='function')new ResizeObserver(schedule).observe(panel);
 return reset;
}
