(() => {
  const view = document.createElement('dialog');
  view.className = 'art-detail';
  view.setAttribute('aria-label', 'Enlarged artwork');
  view.innerHTML = '<div class="detail-tools"><button aria-label="Zoom out">−</button><output></output><button aria-label="Zoom in">+</button><button aria-label="Close zoom" autofocus>×</button></div><div class="detail-scroll"><img draggable="false" alt=""></div>';
  document.body.append(view);
  const area = view.lastElementChild, image = area.firstElementChild;
  const [minus, plus, close] = view.querySelectorAll('button');
  let scale, ratio, drag;
  function size(next, initial = false) {
    const x = initial ? .5 : (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth;
    const y = initial ? .5 : (area.scrollTop + area.clientHeight / 2) / area.scrollHeight;
    scale = Math.max(1, Math.min(3, next));
    image.style.width = Math.min(area.clientWidth, area.clientHeight * ratio) * scale + 'px';
    area.scrollLeft = area.scrollWidth * x - area.clientWidth / 2;
    area.scrollTop = area.scrollHeight * y - area.clientHeight / 2;
    view.querySelector('output').textContent = Math.round(scale * 100) + '%';
    minus.disabled = scale === 1;
    plus.disabled = scale === 3;
  }
  function enlarge(source) {
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    ratio = source.naturalWidth / source.naturalHeight || source.width / source.height || 1;
    view.showModal();
    size(1.5, true);
  }
  const print = document.getElementById('print');
  if (print) {
    print.setAttribute('role','button');
    print.setAttribute('aria-label','Zoom in on artwork');
    print.tabIndex = 0;
    print.onclick = () => enlarge(print.querySelector('img'));
    print.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); print.click(); }
    };
  }
  document.addEventListener('click', e => {
    const poster = e.target.closest('.lfm .frame');
    if (poster && !e.metaKey && !e.ctrlKey) { e.preventDefault(); enlarge(poster.querySelector('img')); }
  });
  minus.onclick = () => size(scale - .5);
  plus.onclick = () => size(scale + .5);
  close.onclick = () => view.close();
  view.onkeydown = e => {
    if (e.key === '+' || e.key === '=') plus.click();
    if (e.key === '-') minus.click();
  };
  window.addEventListener('resize', () => { if (view.open) size(scale); });
  area.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) { drag = null; return; }
    drag = {x:e.clientX, y:e.clientY, left:area.scrollLeft, top:area.scrollTop};
    area.setPointerCapture(e.pointerId);
  };
  area.onpointermove = e => {
    if (!drag) return;
    const dx = drag.x - e.clientX, dy = drag.y - e.clientY;
    if (Math.hypot(dx,dy) > 5) drag.moved = true;
    if (drag.moved && e.pointerType === 'mouse') area.scrollTo(drag.left + dx, drag.top + dy);
  };
  area.onpointercancel = () => { drag = null; };
  area.onpointerup = () => { if (drag && !drag.moved) view.close(); drag = null; };
})();
