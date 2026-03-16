const catMeta = {
  bct:   {color:'#10b981', label:'BC&T'},
  obrig: {color:'#3b82f6', label:'Física · Obrigatória'},
  pesq:  {color:'#f59e0b', label:'Pesquisador'},
  hum:   {color:'#ef4444', label:'Humanidades'},
  opt:   {color:'#8b5cf6', label:'Opção Livre'}
};

/* ===== DONE SET (localStorage) ===== */
function loadDoneSet() {
  try {
    const raw = localStorage.getItem('fisica-done');
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch(e) { return new Set(); }
}
function saveDoneSet(set) {
  try { localStorage.setItem('fisica-done', JSON.stringify([...set])); } catch(e) {}
}
function applyDoneClasses() {
  const done = loadDoneSet();
  document.querySelectorAll('.disc[data-code]').forEach(function(el) {
    el.classList.toggle('disc-done', done.has(el.dataset.code));
  });
}
function toggleDone(code) {
  const done = loadDoneSet();
  if (done.has(code)) { done.delete(code); } else { done.add(code); }
  saveDoneSet(done);
  document.querySelectorAll('.disc[data-code="'+code+'"]').forEach(function(el) {
    el.classList.toggle('disc-done', done.has(code));
  });
  const btn = document.getElementById('mbtn-done');
  if (btn) {
    btn.innerHTML = done.has(code)
      ? '<i data-lucide="check"></i> Cursada'
      : '<i data-lucide="check"></i> Marcar como cursada';
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
  updateProgress();
}

/* 2. Animated progress counter */
function animateCount(el, from, to, total, duration) {
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const val = Math.round(from + (to - from) * p);
    el.textContent = val + ' / ' + total;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function updateProgress() {
  const codes = new Set(
    Array.from(document.querySelectorAll('#roadmap-inter .disc[data-code]'))
      .map(el => el.dataset.code)
  );
  const done = loadDoneSet();
  const count = [...codes].filter(c => done.has(c)).length;
  const total = codes.size;
  const pct = total > 0 ? Math.round(count / total * 100) : 0;
  const countEl = document.getElementById('progress-count');
  const barEl = document.getElementById('progress-bar');
  if (countEl) animateCount(countEl, parseInt((countEl.textContent||'0').split('/')[0]) || 0, count, total, 600);
  if (barEl) barEl.style.width = pct + '%';
}

/* ===== UNIFIED MODAL ===== */
let _currentModalCode = null;

function openModal(codeOrData, isOL) {
  let d, code, meta;

  if (isOL) {
    // OL data object passed directly
    d = codeOrData;
    code = d.code;
    meta = {color:'#8b5cf6', label:'Opção Limitada'};
  } else {
    // DB lookup by code string
    code = codeOrData;
    const dbEntry = DB[code];
    if (!dbEntry) { console.error('not found:', code); return; }
    d = dbEntry;
    meta = catMeta[d.cat_css] || catMeta.opt;
  }

  _currentModalCode = isOL ? null : code;

  // Stripe
  const stripe = document.getElementById('mstripe');
  if (isOL) {
    stripe.className = 'mstripe s-opt';
    stripe.style.background = 'var(--pur)';
  } else {
    stripe.className = 'mstripe s-' + d.cat_css;
    stripe.style.background = '';
  }

  // Badge
  document.getElementById('mcode').textContent = code;
  const pill = document.getElementById('mpill');
  pill.textContent = meta.label;
  pill.style.color = meta.color;
  pill.style.borderColor = meta.color;
  pill.style.background = isOL ? 'rgba(139,92,246,.15)' : meta.color + '1a';

  // Title
  document.getElementById('mtitle').textContent = d.nome;

  // Chips
  const chips = document.getElementById('mchips');
  chips.innerHTML = '';
  if (isOL) {
    chips.innerHTML = '<span class="chip">'+d.cr+'</span><span class="chip">'+d.h+'</span><span class="chip">'+d.reg+'</span>';
  } else {
    if (d.creditos) { const c1=document.createElement('span'); c1.className='chip'; c1.textContent='⚡ '+d.creditos; chips.appendChild(c1); }
    if (d.horas)    { const c2=document.createElement('span'); c2.className='chip'; c2.textContent='⏱ '+d.horas;    chips.appendChild(c2); }
    if (d.regime)   { const c3=document.createElement('span'); c3.className='chip'; c3.textContent=d.regime;             chips.appendChild(c3); }
  }

  // Section labels and content
  const ementaSec  = document.querySelector('#mementa').closest('.msec');
  const objetivoSec = document.querySelector('#mobjetivo').closest('.msec');
  const recSec     = document.querySelector('#mrec').closest('.msec');
  const biblioSec  = document.querySelector('#mbiblio').closest('.msec');

  ementaSec.querySelector('h3').textContent = 'Ementa';
  document.getElementById('mementa').textContent = d.ementa || '';

  const objetivo = isOL ? '' : (d.objetivo || '');
  document.getElementById('mobjetivo').textContent = objetivo;
  objetivoSec.querySelector('h3').textContent = objetivo ? 'Objetivo' : '';
  objetivoSec.style.display = objetivo ? '' : 'none';

  if (isOL) {
    recSec.querySelector('h3').textContent = 'Créditos / Regime';
    document.getElementById('mrec').textContent = d.cr + ' · ' + d.h + ' · ' + d.reg;
  } else {
    recSec.querySelector('h3').textContent = 'Pré-requisitos recomendados';
    document.getElementById('mrec').textContent = d.rec || 'Sem recomendação formal.';
  }
  recSec.style.display = '';

  biblioSec.querySelector('h3').textContent = 'Bibliografia Básica';
  const bl = document.getElementById('mbiblio');
  bl.innerHTML = '';
  (d.biblio||[]).forEach(function(b){ const li=document.createElement('li'); li.textContent=b; bl.appendChild(li); });

  // NEXT link
  const nc = isOL ? d.code.split('-')[0] : (d.next || code.split('-')[0]);
  document.getElementById('mbtn-next').href = 'https://ufabcnext.com/disciplinas?q=' + nc;

  // Done button
  const btnDone = document.getElementById('mbtn-done');
  if (btnDone) {
    if (_currentModalCode) {
      const done = loadDoneSet();
      btnDone.innerHTML = done.has(_currentModalCode)
        ? '<i data-lucide="check"></i> Cursada'
        : '<i data-lucide="check"></i> Marcar como cursada';
      if (typeof lucide !== 'undefined') lucide.createIcons();
      btnDone.style.display = '';
    } else {
      btnDone.style.display = 'none';
    }
  }

  document.getElementById('overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(){
  document.getElementById('overlay').classList.remove('open');
  document.body.style.overflow='';
  _currentModalCode = null;
}
function closeOnBg(e){ if(e.target===document.getElementById('overlay')) closeModal(); }
document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeModal(); });

/* ===== DONE BUTTON IN MODAL ===== */
function modalToggleDone() {
  if (_currentModalCode) toggleDone(_currentModalCode);
}

/* ===== CONTEXT MENU (right-click) for disc-done toggle ===== */
document.addEventListener('contextmenu', function(e) {
  const el = e.target.closest('.disc[data-code]');
  if (el) {
    e.preventDefault();
    toggleDone(el.dataset.code);
  }
});

/* ===== LONG PRESS for disc-done toggle ===== */
(function() {
  let _lpTimer = null;
  document.addEventListener('touchstart', function(e) {
    const el = e.target.closest('.disc[data-code]');
    if (!el) return;
    _lpTimer = setTimeout(function() {
      _lpTimer = null;
      toggleDone(el.dataset.code);
    }, 500);
  }, {passive: true});
  document.addEventListener('touchend', function() {
    if (_lpTimer) { clearTimeout(_lpTimer); _lpTimer = null; }
  }, {passive: true});
  document.addEventListener('touchmove', function() {
    if (_lpTimer) { clearTimeout(_lpTimer); _lpTimer = null; }
  }, {passive: true});
})();

/* ===== TABS ===== */
function switchTab(t){
  document.querySelectorAll('.subtab').forEach(function(el,i){
    el.classList.toggle('active',(i===0&&t==='inter')||(i===1&&t==='pesq'));
  });
  document.querySelectorAll('.roadmap').forEach(function(r){ r.classList.remove('active'); });
  document.getElementById('roadmap-'+t).classList.add('active');
  // Update hash only when on roadmap page
  if (document.getElementById('page-roadmap').classList.contains('active')) {
    window.location.hash = 'roadmap-' + t;
  }
}

/* 13. Dynamic document title */
function switchPage(p) {
  const pages = ['intro','roadmap','ol'];
  document.querySelectorAll('.nav-tab').forEach(function(el,i){ el.classList.toggle('active', pages[i]===p); });
  document.querySelectorAll('.page').forEach(function(el){ el.classList.remove('active'); });
  document.getElementById('page-'+p).classList.add('active');
  window.location.hash = p;
  const titles = {
    intro: 'Guia & Conselhos · Física UFABC',
    roadmap: 'Roadmap · Física UFABC',
    ol: 'Opções Limitadas · Física UFABC'
  };
  document.title = titles[p] || 'Roadmap · Física UFABC';
}

/* ===== OL CARDS ===== */
function buildOLCards() {
  const grid = document.getElementById('ol-cards');
  if (!grid || grid.children.length > 0) return;
  OL_DATA.forEach(function(d) {
    const card = document.createElement('div');
    card.className = 'ol-card';
    card.dataset.search = (d.code + ' ' + d.nome).toLowerCase();
    card.innerHTML = '<div class="ol-card-code">'+d.code+'</div>'
      +'<div class="ol-card-name">'+d.nome+'</div>'
      +'<div class="ol-card-meta"><span class="ol-card-cr">'+d.cr+' · '+d.reg+'</span></div>';
    card.onclick = function() { openModal(d, true); };
    grid.appendChild(card);
  });
  document.getElementById('ol-count').textContent = OL_DATA.length + ' disciplinas';
}

function filterOLCards() {
  const q = document.getElementById('ol-search').value.toLowerCase();
  const cards = document.querySelectorAll('#ol-cards .ol-card');
  let count = 0;
  cards.forEach(function(c) {
    const show = !q || c.dataset.search.indexOf(q) >= 0;
    c.style.display = show ? '' : 'none';
    if (show) count++;
  });
  document.getElementById('ol-count').textContent = count + ' disciplina' + (count!==1?'s':'');
  const empty = document.getElementById('ol-empty');
  if (empty) empty.style.display = count === 0 ? '' : 'none';
}

/* ===== CLONE Q1-Q4 from inter into pesq ===== */
function cloneInterPhaseToPesq() {
  const inter = document.getElementById('roadmap-inter');
  const pesq  = document.getElementById('roadmap-pesq');
  if (!inter || !pesq) return;

  // Find the first phase-divider in pesq (FASE FÍSICA PESQUISADOR) — that's our insertion point
  const pesqDivider = pesq.querySelector('.phase-divider');
  if (!pesqDivider) return;

  // Gather Q1-Q4 nodes from inter: from start up to (but not including) the second phase-divider
  // inter structure: phase-divider(BC&T), quad-row(Q1), quad-arrow, quad-row(Q2), quad-arrow,
  //                  quad-row(Q3), quad-arrow, quad-row(Q4), quad-arrow, phase-divider(FASE FÍSICA), ...
  const interChildren = Array.from(inter.children);
  // First child is the BC&T phase-divider; collect everything up to but not including second phase-divider
  const toClone = [];
  let foundFirst = false;
  for (let i = 0; i < interChildren.length; i++) {
    const el = interChildren[i];
    if (el.classList.contains('phase-divider')) {
      if (!foundFirst) { foundFirst = true; toClone.push(el); continue; }
      else { break; } // stop before second phase-divider
    }
    if (foundFirst) toClone.push(el);
  }

  // Insert cloned nodes before the FASE FÍSICA PESQUISADOR divider
  toClone.forEach(function(el) {
    pesq.insertBefore(el.cloneNode(true), pesqDivider);
  });
  // Add a quad-arrow between Q4 row and the pesq phase-divider
  const arrow = document.createElement('div');
  arrow.className = 'quad-arrow';
  arrow.innerHTML = '<i data-lucide="arrow-down"></i>';
  pesq.insertBefore(arrow, pesqDivider);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

/* ===== HASH ROUTING ===== */
function initFromHash() {
  const hash = window.location.hash.replace('#', '');
  const validPages = ['intro', 'roadmap', 'ol'];
  const validTabs = ['roadmap-inter', 'roadmap-pesq'];

  if (validTabs.indexOf(hash) >= 0) {
    const tab = hash.replace('roadmap-', '');
    switchPage('roadmap');
    switchTab(tab);
  } else if (validPages.indexOf(hash) >= 0) {
    switchPage(hash);
  } else {
    switchPage('intro');
  }
}

/* ===== DOMContentLoaded ===== */
document.addEventListener('DOMContentLoaded', function() {
  buildOLCards();
  cloneInterPhaseToPesq();
  applyDoneClasses();
  initFromHash();
  updateProgress();

  /* 12. Back-to-top scroll listener */
  const backBtn = document.getElementById('back-to-top');
  if (backBtn) {
    window.addEventListener('scroll', function() {
      backBtn.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });
  }

  if (typeof lucide !== 'undefined') lucide.createIcons();
});
