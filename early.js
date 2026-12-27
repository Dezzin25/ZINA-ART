const $=q=>document.querySelector(q)
const works=[2, 19, 5, 6, 74, 28, 80, 33, 23, 37, 53, 24, 58, 62, 66, 29, 52, 86, 16, 17, 18, 36, 34, 38, 43, 56, 71, 70, 72, 76, 78, 77, 75, 81].map(id=>{const num=String(id).padStart(2,'0');return {title:'No. '+num,src:'assets/early/'+num+'.jpg'}})
const frame=w=>'<div class="frame"><div class="opening"><img loading="lazy" width="1400" height="1400" src="'+w.src+'" alt="'+w.title+'"></div></div>'
const modal=$('dialog')
function detail(w){
 $('#print').innerHTML=frame(w)
 $('h2').textContent=w.title
 $('#ask').href='mailto:zinakazantseva@gmail.com?subject='+encodeURIComponent('Girls 2023–2024 — '+w.title)
 modal.showModal()
}
$('#close').onclick=()=>modal.close()
works.forEach((w,i)=>{
 if(i===0||i===18){
 const h=document.createElement('h3')
 h.innerHTML=i===0?'<span>01</span> Silhouettes in Red':'<span>02</span> Portraits in Colour'
 $('#grid').append(h)
 }
 const b=document.createElement('button')
 b.innerHTML='<div class="wall">'+frame(w)+'</div>'+w.title
 b.onclick=()=>detail(w)
 $('#grid').append(b)
})
