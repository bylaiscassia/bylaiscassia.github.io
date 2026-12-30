/* Medição do site bylaiscassia.com.br
   Google Analytics sem sinais de anúncio, aviso de cookies e contagem de cliques por botão.
   Visitas da própria Laís (abriu /orcamento/?eu neste navegador) não entram nos números. */
(function () {
  var ID = 'G-LG7L8CC5QP';
  var K = 'bl_ck', KEU = 'bl_eu';
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  if (/[?&](eu|modo=lais)\b/.test(location.search)) gravar(KEU, '1');
  // de onde a visita chegou, guardado na sessão para o orçamento
  try {
    if (!sessionStorage.getItem('bl_src')) {
      var q = new URLSearchParams(location.search), ref = document.referrer, o = 'direto';
      if (q.get('utm_source')) o = q.get('utm_source') + (q.get('utm_medium') ? ' / ' + q.get('utm_medium') : '');
      else if (ref && ref.indexOf(location.host) < 0) { try { o = new URL(ref).hostname.replace(/^www\./, ''); } catch (x) {} }
      sessionStorage.setItem('bl_src', o + ' · ' + location.pathname);
    }
  } catch (e) {}
  var interno = ler(KEU) === '1';
  var escolha = ler(K);

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  window.medir = function (nome, p) { if (!interno) gtag('event', nome, p || {}); };
  if (interno) return;

  gtag('consent', 'default', {
    analytics_storage: escolha === 'nao' ? 'denied' : 'granted',
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

  // aviso de cookies
  function aviso() {
    if (escolha || document.getElementById('ck')) return;
    var st = document.createElement('style');
    st.textContent = '#ck{position:fixed;left:16px;bottom:16px;z-index:9999;max-width:340px;background:#FBF8F3;color:#2B2420;border:1px solid #E0D3C0;border-radius:16px;padding:16px 18px;box-shadow:0 18px 40px -20px rgba(62,20,32,.45);font:14px/1.45 Manrope,system-ui,sans-serif}' +
      '#ck p{margin:0 0 12px}#ck a{color:#5C1F2E}#ck div{display:flex;gap:8px}#ck button{font:600 13px Manrope,system-ui,sans-serif;border-radius:999px;padding:9px 16px;cursor:pointer;border:1px solid #5C1F2E}' +
      '#ck .a{background:#5C1F2E;color:#F5EFE6}#ck .r{background:transparent;color:#5C1F2E}@media(max-width:560px){#ck{left:12px;right:12px;bottom:84px;max-width:none}}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p>Uso cookies de análise para saber como o site é usado. Nada de anúncio. <a href="/privacidade/#site">Saiba mais</a></p><div><button type="button" class="a">Tudo bem</button><button type="button" class="r">Recusar</button></div>';
    document.body.appendChild(d);
    d.querySelector('.a').onclick = function () { gravar(K, 'sim'); d.remove(); };
    d.querySelector('.r').onclick = function () {
      gravar(K, 'nao'); gtag('consent', 'update', { analytics_storage: 'denied' }); d.remove();
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aviso); else aviso();

  // nome legível de cada botão ou link
  function limpo(t) { return (t || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function secao(el) {
    var s = el.closest('section[id],header,footer,aside,nav,.direct,.top-d,.bar');
    if (!s) return 'página';
    if (s.id) return s.id;
    if (s.matches('header,nav')) return 'menu';
    if (s.matches('footer')) return 'rodapé';
    if (s.matches('.direct,.top-d')) return 'orçamento direto';
    if (s.matches('.bar')) return 'barra do celular';
    return 'resumo';
  }
  function nome(a) {
    if (a.dataset.medir) return a.dataset.medir;
    var h = a.getAttribute('href') || '', txt = limpo(a.getAttribute('aria-label') || a.textContent), sc = secao(a);
    if (a.closest('.pk')) { var p = a.closest('.pk').querySelector('h3'); return 'Pacote ' + limpo(p && p.textContent); }
    if (a.matches('button.vbox')) return 'Vídeo ' + (a.dataset.v || '');
    if (/wa\.me|whatsapp/i.test(h)) return 'WhatsApp · ' + sc;
    if (/^mailto:/i.test(h)) return 'E-mail · ' + sc;
    if (/instagram\.com/i.test(h)) return 'Instagram · ' + sc;
    if (/tiktok\.com/i.test(h)) return 'TikTok · ' + sc;
    if (/youtube\.com|youtu\.be/i.test(h)) return 'YouTube · ' + sc;
    if (/share\.google|g\.page|google\.com\/maps/i.test(h)) return 'Perfil no Google · ' + sc;
    if (/\/orcamento/.test(h)) return 'Montar orçamento · ' + sc;
    if (/\/portfolio/.test(h) && !/#/.test(h)) return 'Portfólio · ' + sc;
    if (/^#/.test(h)) return 'Menu ' + txt;
    if (a.matches('.ch,.oc,.fb-f,.nsel *')) return 'Filtro ' + txt;
    if (a.tagName === 'A') return (/^https?:/.test(h) && h.indexOf(location.host) < 0 ? 'Link externo ' : 'Link ') + txt;
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button.vbox,button.ch,button.oc,button.fb-f,[data-medir]');
    if (!a) return;
    var n = nome(a);
    if (n) gtag('event', 'clique', { botao: n });
  }, true);
})();
