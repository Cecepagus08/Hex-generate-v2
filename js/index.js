
// Utility: random hex
function randHex(){
  const r = Math.floor(Math.random()*256);
  const g = Math.floor(Math.random()*256);
  const b = Math.floor(Math.random()*256);
  return rgbToHex(r,g,b);
}
function toHex(n){ return n.toString(16).padStart(2,'0').toUpperCase(); }
function rgbToHex(r,g,b){ return '#' + toHex(r) + toHex(g) + toHex(b); }

function hexToRgb(hex){
  const h = hex.replace('#','');
  return [
    parseInt(h.substring(0,2),16),
    parseInt(h.substring(2,4),16),
    parseInt(h.substring(4,6),16)
  ];
}
function rgbToHsl(r,g,b){
  r/=255; g/=255; b/=255;
  const max=Math.max(r,g,b), min=Math.min(r,g,b);
  let h=0, s=0, l=(max+min)/2;
  if(max!==min){
    const d=max-min;
    s = l>0.5 ? d/(2-max-min) : d/(max+min);
    switch(max){
      case r: h = (g-b)/d + (g<b?6:0); break;
      case g: h = (b-r)/d + 2; break;
      case b: h = (r-g)/d + 4; break;
    }
    h /= 6;
  }
  return [ Math.round(h*360), Math.round(s*100), Math.round(l*100) ];
}

// DOM
const visual = document.getElementById('visual');
const hexText = document.getElementById('hex');
const fmtHexText = document.getElementById('fmtHexText');
const fmtRgbText = document.getElementById('fmtRgbText');
const fmtHslText = document.getElementById('fmtHslText');
const historyEl = document.getElementById('history');
const toast = document.getElementById('toast');

const generateBtn = document.getElementById('generate');
const copyBtn = document.getElementById('copy');
const copyRgbBtn = document.getElementById('copy-rgb');
const copyHslBtn = document.getElementById('copy-hsl');

// small history
let history = [];

// Update UI
function setColor(hex, pushHistory=true){
  hex = String(hex).toUpperCase();
  if(!/^#([0-9A-F]{6})$/.test(hex)) return;

  // preview
  visual.style.background = hex;
  hexText.textContent = hex;
  fmtHexText.textContent = hex;

  // rgb + hsl
  const [r,g,b] = hexToRgb(hex);
  fmtRgbText.textContent = `${r}, ${g}, ${b}`;
  const [h,s,l] = rgbToHsl(r,g,b);
  fmtHslText.textContent = `${h}°, ${s}%, ${l}%`;

  // history
  if(pushHistory){
    history.unshift(hex);
    history = Array.from(new Set(history)); // unik
    if(history.length>6) history.pop();
    renderHistory();
  }
}

function renderHistory(){
  historyEl.innerHTML='';
  history.forEach(h=>{
    const d = document.createElement('button');
    d.className='w-8 h-8 rounded-md border border-white/20 hover:scale-110 transition';
    d.title = h;
    d.style.background = h;
    d.setAttribute('aria-label', 'Restore ' + h);
    d.addEventListener('click', ()=> setColor(h, false));
    historyEl.appendChild(d);
  });
}

// copy
async function copyText(text){
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position='fixed';
      ta.style.left='-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast('Copied: ' + text);
  }catch(e){
    showToast('Copy failed');
    console.error(e);
  }
}

// toast
let toastTimeout = null;
function showToast(msg){
  toast.textContent = msg;
  toast.classList.remove("hidden","opacity-0");
  toast.classList.add("opacity-100");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(()=>{
    toast.classList.add("opacity-0");
    setTimeout(()=> toast.classList.add("hidden"), 300);
  }, 1500);
}

// wiring
generateBtn.addEventListener('click', ()=>{
  generateBtn.animate([{ transform:'scale(1)' },{ transform:'scale(0.95)' },{ transform:'scale(1)' }], { duration:200, easing:'ease' });
  setColor(randHex(), true);
});
copyBtn.addEventListener('click', ()=> copyText(hexText.textContent));
copyRgbBtn.addEventListener('click', ()=> copyText(`rgb(${fmtRgbText.textContent})`));
copyHslBtn.addEventListener('click', ()=> copyText(`hsl(${fmtHslText.textContent})`));

// keyboard shortcuts
document.addEventListener('keydown', (e)=>{
  if(e.key.toLowerCase()==='g'){ generateBtn.click(); }
  if(e.key.toLowerCase()==='c'){ copyBtn.click(); }
});

// init
setColor(randHex(), true);
