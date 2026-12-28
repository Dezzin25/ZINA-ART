(() => {
  const selector = '#print img, .lfm .frame img, .lightbox:not(.zoomed) .lightbox-image';
  const lens = document.createElement('canvas');
  lens.className = 'art-lens';
  lens.setAttribute('aria-hidden','true');
  const ctx = lens.getContext('2d');
  let active, pointer;
  function hide() {
    lens.remove();
    active = pointer = null;
  }
  function show(img, x, y, touch) {
    if (!img.naturalWidth) return;
    const r = img.getBoundingClientRect();
    const fit = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const w = img.naturalWidth * fit, h = img.naturalHeight * fit;
    const left = r.left + (r.width-w)/2, top = r.top + (r.height-h)/2;
    const u = x-left, v = y-top;
    if (u<0 || v<0 || u>w || v>h) { lens.remove(); return; }
    const d = Math.round(Math.min(touch ? 148 : 186, innerWidth*.42, innerHeight*.38));
    const pixels = Math.round(d * Math.min(devicePixelRatio,3));
    if (lens.width !== pixels || lens.height !== pixels) {
      lens.width = lens.height = pixels;
      lens.style.width = lens.style.height = d+'px';
    }
    const host = img.closest('dialog') || document.body;
    if (lens.parentNode !== host) host.append(lens);
    const clamp = (n,limit) => Math.max(4, Math.min(n, limit-d-4));
    const lx = clamp(x-d/2,innerWidth);
    const ly = clamp(touch ? (y>d+32 ? y-d-28 : y+32) : y-d/2,innerHeight);
    lens.style.transform = 'translate3d('+lx+'px,'+ly+'px,0)';
    ctx.setTransform(pixels/d,0,0,pixels/d,0,0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,d,d);
    ctx.drawImage(img,d/2-u*2.35,d/2-v*2.35,w*2.35,h*2.35);
  }
  document.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return hide();
    if (!e.target.matches(selector)) return;
    active = e.target;
    pointer = e.pointerId;
    if (e.pointerType !== 'mouse') active.setPointerCapture(pointer);
    show(active,e.clientX,e.clientY,e.pointerType !== 'mouse');
  });
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      if (!e.target.matches(selector)) return hide();
      active = e.target;
      pointer = e.pointerId;
    }
    if (active && pointer === e.pointerId) show(active,e.clientX,e.clientY,e.pointerType !== 'mouse');
  });
  document.addEventListener('pointerout', e => {
    if (e.target === active && e.pointerType === 'mouse') hide();
  });
  for (const event of ['pointerup','pointercancel','close','scroll','visibilitychange','keydown'])
    document.addEventListener(event,hide,true);
  window.addEventListener('blur',hide);
  window.addEventListener('resize',hide);
  document.addEventListener('dragstart',e => { if(e.target.matches(selector)) e.preventDefault(); });
  document.addEventListener('contextmenu',e => { if(active && e.target === active) e.preventDefault(); });
  document.addEventListener('click', e => {
    if(e.detail && e.target.closest('.lfm .frame')) e.preventDefault();
  });
  const print = document.getElementById('print');
  if (print) {
    print.tabIndex = 0;
    print.setAttribute('aria-label','Use arrow keys to move the magnifier');
    let x=.5,y=.5;
    print.onblur = () => { hide(); x=y=.5; };
    print.onkeydown = e => {
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)) return;
      e.preventDefault();
      x=Math.max(0,Math.min(1,x+(e.key==='ArrowRight'?.05:e.key==='ArrowLeft'?-.05:0)));
      y=Math.max(0,Math.min(1,y+(e.key==='ArrowDown'?.05:e.key==='ArrowUp'?-.05:0)));
      const img=print.querySelector('img'), r=img.getBoundingClientRect();
      show(img,r.left+x*r.width,r.top+y*r.height,false);
    };
  }
})();
