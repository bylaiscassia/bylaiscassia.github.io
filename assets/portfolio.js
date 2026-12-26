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

  // loops sem som que tocam só quando aparecem
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loops = document.querySelectorAll('video.lp');
  if (!reduce && 'IntersectionObserver' in window) {
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else v.pause();
      });
    }, { threshold: .25 });
    loops.forEach(function (v) { lo.observe(v); });
  }

  // vídeos com som, um de cada vez
  function pauseAll(except) {
    document.querySelectorAll('.vbox video').forEach(function (o) { if (o !== except) o.pause(); });
  }
  document.querySelectorAll('.vbox').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.querySelector('video')) return;
      var id = b.dataset.v;
      var v = document.createElement('video');
      v.src = '/videos/' + id + '.mp4'; v.poster = '/posters/' + id + '.jpg';
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', '');
      v.addEventListener('play', function () { pauseAll(v); });
      b.innerHTML = ''; b.appendChild(v); b.style.cursor = 'default';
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
  wire('.ch', 'n', function (v) { nSel = v; });
  wire('.oc', 'o', function (v) { oSel = v; });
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
