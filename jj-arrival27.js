(()=>{
 const launch=Date.parse('2027-01-01T06:00:00Z');
 let timer;
 function refresh(){
 clearTimeout(timer);
 const remaining=launch-Date.now();
 if(remaining>0){timer=setTimeout(refresh,Math.min(remaining,3600000));return}
 document.documentElement.classList.add('arrival27');
 document.removeEventListener('visibilitychange',refresh);
 }
 document.addEventListener('visibilitychange',refresh);refresh()
})();
