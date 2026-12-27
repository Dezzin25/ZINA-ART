const $=q=>document.querySelector(q)
const titles="Queen Mood|Dear Santa|Christmas Rules|The Joy of Magic|Angel, Not Yours|Everything I Want|Believe in Your Fucking Self|Too Pretty for You|Soul Contact|No Pressure, No Diamonds|Too Sexy for All This Stress|Fuck What People Think|I’m Not Asking|So in Love|Normal Is So Fucking Boring|Made in Heaven|Always Myself|Dragon|Try Harder|So Princess|She Was Right|Catch Me If You Can|All Is OK|Muse|Limited Edition|Too Much|I’m a Weapon".split('|')
const works=titles.map((title,i)=>({title,src:'assets/2026/'+(i?163+i:'164copy')+'.jpg'}))
const picks=[21,7,13,6,16,11,0,19,26,8,17,23,10,15].map(i=>works[i])
const frame=w=>'<div class="frame"><div class="opening"><img loading="lazy" width="1400" height="1960" src="'+w.src+'" alt="'+w.title+'"></div></div>'
const modal=$('dialog')
function detail(w){
 $('#print').innerHTML=frame(w)
 $('h2').textContent=w.title
 $('#ask').href='mailto:zinakazantseva@gmail.com?subject='+encodeURIComponent('Girls 2026 — '+w.title)
 modal.showModal()
}
$('#close').onclick=()=>modal.close()
works.forEach((w,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<div class="wall">'+frame(w)+'</div><small>'+String(i+1).padStart(2,'0')+'</small>'+w.title
 b.onclick=()=>detail(w)
 $('#grid').append(b)
})
let started=false
async function route(){
 const gallery=location.hash==='#gallery'
 $('main').hidden=gallery
 $('#room').hidden=!gallery
 document.querySelectorAll('nav a').forEach((a,i)=>a.classList.toggle('active',a.hash===(gallery?'#gallery':'#artworks')))
 window.scrollTo(0,0)
 if(gallery&&!started){
  started=true
  const {exhibit}=await import('./hall.js?v=restore8')
  exhibit(picks,detail)
 }else if(gallery)window.dispatchEvent(new Event('resize'))
}
window.onhashchange=route
route()
