const $=q=>document.querySelector(q)
const titles=["You Don\u2019t Know", "Dazed", "Block You", "Champagne", "Why Do Women Cry?", "Jaguar", "Fire in Your Eyes", "Hey Santa", "High IQ", "Not on Sale I", "How Are You?", "Angel", "F1", "I Found Me", "My Own Rules", "Magic", "Soul", "Spotify", "In Your Mind", "Infinity", "Diamonds", "In Your Thoughts", "Pleasure", "Money Magnet", "Versace", "Porsche 911", "Favourite Sign", "Small Talk", "CEO", "Not on Sale II", "Good Karma", "No Chance", "Waiting for a Miracle", "My Own Star"]
const works=[192, 189, 187, 177, 184, 180, 170, 182, 168, 164, 183, 191, 165, 179, 175, 166, 194, 188, 171, 167, 190, 185, 176, 178, 174, 181, 186, 169, 172, 193, 195, 173, 196, 197].map(id=>({title:titles[id-164],src:'assets/2025/'+id+'.jpg'}))
const frame=w=>'<div class="frame"><div class="opening"><img loading="lazy" width="1400" height="1400" src="'+w.src+'" alt="'+w.title+'"></div></div>'
const modal=$('dialog')
function detail(w){
 $('#print').innerHTML=frame(w)
 $('h2').textContent=w.title
 $('#ask').href='mailto:zinakazantseva@gmail.com?subject='+encodeURIComponent('Girls 2025 — '+w.title)
 modal.showModal()
}
$('#close').onclick=()=>modal.close()
works.forEach((w,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<div class="wall">'+frame(w)+'</div><small>'+String(i+1).padStart(2,'0')+'</small>'+w.title
 b.onclick=()=>detail(w)
 $('#grid').append(b)
})
