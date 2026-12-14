const slides = [...document.querySelectorAll('.slide')];
const dots = document.getElementById('dots');
const num = document.getElementById('slide-num');
const bar = document.getElementById('progress');
let cur = 0;
// Las diapositivas de la presentación llegan hasta el cierre; el resto es material de respaldo.
const MAIN = slides.findIndex(s => s.dataset.title === 'Cierre') + 1;

slides.forEach((s, i) => {
  const d = document.createElement('button');
  d.className = 'nav-dot';
  d.title = s.dataset.title || '';
  d.onclick = () => go(i);
  if (i === MAIN) d.style.marginLeft = '14px';
  dots.appendChild(d);
});

function go(i) {
  cur = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((s, k) => s.classList.toggle('active', k === cur));
  [...dots.children].forEach((d, k) => d.classList.toggle('on', k === cur));
  if (cur < MAIN) {
    num.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(MAIN).padStart(2, '0');
    bar.style.width = ((cur + 1) / MAIN * 100) + '%';
  } else {
    num.textContent = cur === MAIN ? 'Anexo · Índice' : 'Anexo ' + (cur - MAIN) + ' / ' + (slides.length - MAIN - 1);
    bar.style.width = '100%';
  }
  history.replaceState(null, '', '#' + (cur + 1));
}

document.getElementById('prev').onclick = () => go(cur - 1);
document.getElementById('next').onclick = () => go(cur + 1);
document.addEventListener('keydown', e => {
  if (e.key === 'h' || e.key === 'H') { document.body.classList.toggle('nonav'); return; }
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
  if (e.key === 'Home') go(0);
  if (e.key === 'End') go(slides.length - 1);
});
document.querySelectorAll('[data-go]').forEach(b => {
  b.onclick = () => go(slides.indexOf(document.getElementById(b.dataset.go)));
});

// Aparición progresiva: cada elemento entra en cascada al abrir la diapositiva
function marcar(el, i, step){
  el.classList.add('rv');
  if(el.classList.contains('blob')||el.tagName==='svg'&&el.style.pointerEvents==='none') el.classList.add('blobfade');
  else if(el.tagName==='IMG'||/tile|chk|cq|pill1|db|win/.test(el.className)) el.classList.add('pop');
  el.style.setProperty('--d', Math.min(i*step, 3.2)+'s');
}
slides.forEach(s=>{
  let i=0;
  if(s.classList.contains('canvas')){
    const st=s.querySelector('.stage'); const step=parseFloat(st.dataset.step||'0.12');
    [...st.children].forEach(el=>{ if(el.classList.contains('blob')){marcar(el,0,0);return;} marcar(el,++i,step); });
  } else {
    const hojas=['grid','flow','pill-row','steps','cols','backup-group'];
    [...s.children].forEach(el=>{
      if(hojas.some(c=>el.classList.contains(c))) [...el.children].forEach(h=>marcar(h,++i,.12));
      else if(el.tagName==='TABLE') el.querySelectorAll('tr').forEach(r=>marcar(r,++i,.1));
      else marcar(el,++i,.12);
    });
  }
});

function fit(){
  const k=Math.min(innerWidth/1920,innerHeight/1080);
  document.querySelectorAll('.stage').forEach(s=>{s.style.transform='scale('+k+')';s.style.marginLeft=(-960*k)+'px';s.style.marginTop=(-540*k)+'px';});
}
addEventListener('resize',fit);fit();

go((parseInt(location.hash.slice(1), 10) || 1) - 1);
