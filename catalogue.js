const $=s=>document.querySelector(s), book=$('#book'), toc=$('#toc'), detail=$('#detail')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const works=series.flatMap(s=>s.works.map(w=>({...w,year:s.year})))
const end=works.length+2, num=i=>String(i).padStart(2,'0')
const chapters=series.map(s=>[s.year,2+works.findIndex(w=>w.year===s.year)])
const links=chapters.map(([year,n])=>'<button data-go="'+n+'">Girls '+year+'<small>'+num(n)+'</small></button>').join('')
$('#toc nav').innerHTML='<button data-go="0">Cover</button>'+links
$('#seek').max=end
let pos=0, focusPage=0
function page(i){
 const p=document.createElement('section')
 p.className='page '+(i===0||i===end?'solo':i%2?'left':'right')
 const row=(a,b)=>'<div class="row">'+a+'<span>'+b+'</span></div>'
 if(i===0){
   p.classList.add('cover')
   p.innerHTML='<h1>ZINA</h1>'+row('Girls &nbsp; / &nbsp; 95 works','2023 — 2026')+'<div class="cover-portrait"><img alt="So in Love" src="assets/2026/176.jpg"></div>'
   p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-label','Open catalogue')
   p.onclick=()=>go(1);p.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();go(1)}}
 }else if(i===1){
   p.classList.add('contents')
   p.innerHTML=row('Zina Kazantseva','Amsterdam')+'<h2>Contents</h2><nav>'+links+'</nav>'+row('Girls / Selected works','01')
 }else if(i===end){
   p.classList.add('back')
   p.innerHTML=row('ZINA','2023 — 2026')+'<div class="credits"><div class="signature" role="img" aria-label="Zina"></div><a href="mailto:zinakazantseva@gmail.com">zinakazantseva@gmail.com</a><a href="https://www.instagram.com/zinaidakazantseva/">@zinaidakazantseva ↗</a></div>'+row('<button data-go="0">Back to cover</button>','Amsterdam')
 }else{
   const w=works[i-2]
   p.innerHTML=row('ZINA','Girls / '+w.year)+'<button class="art"><img src="'+w.src+'" alt=""></button>'+row('<b></b>',num(i))
   p.querySelector('b').textContent=w.title
   p.querySelector('img').alt=w.title
   p.querySelector('button').onclick=()=>{
     const img=$('#detail img');img.src=w.src;img.alt=w.title;detail.showModal()
   }
 }
 return p
}
function go(n,animate=true){
 const before=pos
 focusPage=Math.max(0,Math.min(end,n))
 pos=focusPage===0||focusPage===end?focusPage:focusPage-(focusPage%2===0?1:0)
 const pair=pos>0&&pos<end
 const forward=pos>before
 const previous=[...book.children].slice(0,before===0||before===end?1:2)
 for(const leaf of previous){leaf.getAnimations().forEach(animation=>animation.cancel());leaf.style.zIndex="";leaf.classList.remove("turning")}
 book.replaceChildren(page(pos))
 if(pair) book.append(page(pos+1))
 if(animate&&before!==pos&&!reduced.matches){
   const duration=680
   if(pair&&previous.length){
     const outgoing=previous[forward?previous.length-1:0]
     const incoming=book.children[forward?0:1]
     const angle=forward?-1:1
     for(const leaf of previous){
       leaf.inert=true
       Object.assign(leaf.style,{position:'absolute',top:'0',left:(leaf===outgoing)===forward?'50%':'0',width:'50%',height:'100%',paddingBlock:'2.25%',pointerEvents:'none'})
       book.append(leaf)
     }
     incoming.style.transformOrigin=forward?'right':'left'
     outgoing.style.transformOrigin=forward?'left':'right'
     outgoing.style.zIndex=3
     incoming.style.zIndex=2
     for(const leaf of [outgoing,incoming])leaf.classList.add('turning')
     const opts={duration,easing:'cubic-bezier(.36,.03,.22,1)',fill:'both'}
     outgoing.animate([{transform:'rotateY(0)'},{transform:'rotateY('+angle*180+'deg)',filter:'brightness(.67)'}],opts)
     const flip=incoming.animate([{transform:'rotateY('+(-angle*180)+'deg)',filter:'brightness(.66)'},{transform:'rotateY(0)',filter:'brightness(1)'}],opts)
     flip.onfinish=()=>{
       previous.forEach(leaf=>leaf.remove())
       incoming.classList.remove('turning')
       incoming.style.zIndex=''
       flip.cancel()
     }
   }else{
     book.animate([{transform:'rotateY('+(forward?-80:80)+'deg)',filter:'brightness(.75)'},{transform:'rotateY(0)',filter:'brightness(1)'}],{duration:480,easing:'ease-out'})
   }
 }
 $('#prev').disabled=pos===0;$('#next').disabled=pos===end
 $('#seek').value=focusPage
 $('output').textContent=pos===0?'Cover':pos===end?'End':num(pos)+(pair?'–'+num(pos+1):'')+' / '+(end-1)
 history.replaceState(null,'','#'+focusPage)
}
function step(d){go(pos+d*(pos===0||pos===end?1:2))}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
$('#menu').onclick=()=>toc.showModal()
$('#seek').oninput=e=>go(+e.target.value,false)
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-close')) b.closest('dialog').close()
 if(b.dataset.go){toc.close();go(+b.dataset.go)}
})
document.addEventListener('keydown',e=>{
 if(detail.open||toc.open||e.target.matches('input'))return
 if(e.key==="ArrowRight")step(1)
 if(e.key==='ArrowLeft')step(-1)
})
let start
$('main').ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
$('main').ontouchcancel=()=>start=null
$('main').ontouchend=e=>{
 if(!start)return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){e.preventDefault();step(dx<0?1:-1)}
 start=null
}

go(/^#\d+$/.test(location.hash)?Number(location.hash.slice(1)):0,false)

if(new URLSearchParams(location.search).has('open') && pos===0){
 history.replaceState(null,'','catalogue.html#0')
 if(!reduced.matches) book.animate([{opacity:0,transform:'scale(.83) rotate(-7deg)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
 setTimeout(()=>{if(!pos&&!toc.open)go(1)},reduced.matches?0:780)
}
