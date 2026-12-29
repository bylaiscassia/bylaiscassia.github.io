(function () {
  // barra do topo
  var nav = document.querySelector('.nav');
  addEventListener('scroll', function () { nav.classList.toggle('sc-on', scrollY > 10); }, { passive: true });

  // revelar ao rolar
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // loops sem som que tocam quando aparecem (inclusive com "reduzir movimento" e modo de pouca energia)
  var loops = [].slice.call(document.querySelectorAll('video.lp'));
  function prep(v) {
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true;
    if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; v.load(); }
  }
  function tryPlay(v) {
    prep(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () { v.dataset.wait = '1'; });
  }
  function visible(v) { var r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; }
  if ('IntersectionObserver' in window) {
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? tryPlay(e.target) : e.target.pause(); });
    }, { threshold: .2 });
    loops.forEach(function (v) { lo.observe(v); });
  } else loops.forEach(tryPlay);
  // se o navegador bloquear o play automático, toca no primeiro toque ou rolagem
  function wake() { loops.forEach(function (v) { if (v.paused && visible(v)) tryPlay(v); }); }
  ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (ev) { addEventListener(ev, wake, { passive: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  loops.forEach(function (v) { v.addEventListener('click', function () { tryPlay(v); }); });

  // vídeos com som, um de cada vez
  function pauseAll(except) {
    document.querySelectorAll('.vbox video').forEach(function (o) { if (o !== except) o.pause(); });
  }
  document.querySelectorAll('button.vbox').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.v;
      var box = document.createElement('div');
      box.className = b.className + ' on'; box.dataset.v = id;
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.poster = '/posters/' + id + '.jpg'; v.src = '/videos/' + id + '.mp4';
      v.addEventListener('play', function () { pauseAll(v); });
      box.appendChild(v);
      b.parentNode.replaceChild(box, b);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });

  // filtros
  var rows = document.querySelector('.rows');
  if (!rows) return;
  rows.querySelectorAll('.nrow').forEach(function (r) { r.dataset.count = r.querySelectorAll('.vc').length; });
  var nSel = 'todos', oSel = 'todos';
  var empty = document.querySelector('.empty');
  function apply() {
    pauseAll();
    var flat = oSel !== 'todos';
    rows.classList.toggle('flat', flat);
    var shown = 0;
    rows.querySelectorAll('.nrow').forEach(function (r) {
      var okN = nSel === 'todos' || r.dataset.n === nSel;
      var vis = 0;
      r.querySelectorAll('.vc').forEach(function (c) {
        var ok = okN && (oSel === 'todos' || c.dataset.obj === oSel);
        c.hidden = !ok; if (ok) vis++;
      });
      r.hidden = vis === 0; shown += vis;
    });
    empty.hidden = shown > 0;
  }
  function wire(sel, attr, set) {
    document.querySelectorAll(sel).forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll(sel).forEach(function (x) { x.classList.toggle('on', x === b); });
        set(b.dataset[attr]); apply();
      });
    });
  }
  wire('.ch', 'n', function (v) { nSel = v; var s = document.querySelector('.nsel select'); if (s) s.value = v; });
  var fun = document.querySelector('.funil');
  document.querySelectorAll('.oc').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.o;
      if (v === oSel && v !== 'todos') v = 'todos';
      oSel = v;
      document.querySelectorAll('.oc').forEach(function (x) { x.classList.toggle('on', x.dataset.o === v); });
      if (fun) fun.classList.toggle('sel', v !== 'todos');
      apply();
    });
  });
  var ns = document.querySelector('.nsel select');
  if (ns) ns.addEventListener('change', function () {
    nSel = ns.value;
    document.querySelectorAll('.ch').forEach(function (x) { x.classList.toggle('on', x.dataset.n === nSel); });
    apply();
    var r = document.querySelector('.rows'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();

/* filtro dos feedbacks */
(function(){
  var bs=document.querySelectorAll('.fb-f');
  bs.forEach(function(b){b.addEventListener('click',function(){
    var p=b.dataset.p;
    bs.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
    document.querySelectorAll('.fb-c').forEach(function(c){c.hidden=!!p&&c.dataset.p!==p});
    var tr=document.querySelector('.fb-tr'); if(tr) tr.scrollTo({left:0});
  })});
})();

/* janela de avaliações do Google */
(function(){
  var rs=document.querySelectorAll('.g-r'); if(!rs.length) return;
  var ds=document.querySelectorAll('.gw-d i'), i=0;
  function go(n){i=(n+rs.length)%rs.length; rs.forEach(function(r,k){r.hidden=k!==i}); ds.forEach(function(d,k){d.classList.toggle('on',k===i)});}
  document.querySelector('.gw-p').addEventListener('click',function(){go(i-1)});
  document.querySelector('.gw-x').addEventListener('click',function(){go(i+1)});
})();
/* setas dos prints */
(function(){
  document.querySelectorAll('.pp-w').forEach(function(w){
    var tr=w.querySelector('.pp-tr'), pv=w.querySelector('.pp-pv'), nx=w.querySelector('.pp-nx');
    function step(){var im=tr.querySelector('img');return im?im.getBoundingClientRect().width+16:tr.clientWidth*.8}
    function upd(){var max=tr.scrollWidth-tr.clientWidth-4; pv.hidden=tr.scrollLeft<=4; nx.hidden=tr.scrollLeft>=max;}
    pv.addEventListener('click',function(){tr.scrollBy({left:-step(),behavior:'smooth'})});
    nx.addEventListener('click',function(){tr.scrollBy({left:step(),behavior:'smooth'})});
    tr.addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd);
    tr.querySelectorAll('img').forEach(function(i){i.addEventListener('load',upd)}); setTimeout(upd,300); upd();
  });
})();
/* menu do celular */
(function(){
  var b=document.querySelector('.hb'), m=document.getElementById('mnav'); if(!b||!m) return;
  function set(o){
    b.setAttribute('aria-expanded',String(o)); b.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');
    document.body.classList.toggle('mn-on',o);
    if(o){m.hidden=false; requestAnimationFrame(function(){m.classList.add('open')});}
    else{m.classList.remove('open'); setTimeout(function(){if(b.getAttribute('aria-expanded')==='false') m.hidden=true},250);}
  }
  b.addEventListener('click',function(){set(b.getAttribute('aria-expanded')!=='true')});
  m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape') set(false)});
})();
