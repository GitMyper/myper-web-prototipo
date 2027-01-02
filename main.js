/* Myper · Sitio (prototipo v2). Sin librerías. Sin JavaScript o con «reducir movimiento», todo se lee igual. */
(function () {
  'use strict';
  var d = document, raiz = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var mov = raiz.classList.contains('mov');
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* Telón entre páginas */
  var telon = d.createElement('div'); telon.className = 'telon'; d.body.appendChild(telon);
  function abrirTelon() {
    if (!raiz.classList.contains('llega')) return;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      telon.classList.add('abre'); raiz.classList.remove('llega');
      setTimeout(function () { telon.className = 'telon'; }, 700);
    }); });
  }
  abrirTelon();
  addEventListener('pageshow', function (e) { if (e.persisted) telon.className = 'telon'; });
  if (mov) d.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target) return;
    var h = a.getAttribute('href') || '';
    if (!/^[\w-]+\.html(\?|$)/.test(h)) return;
    e.preventDefault(); telon.classList.add('cierra');
    try { sessionStorage.setItem('telon', '1'); } catch (x) { /* sin almacenamiento */ }
    setTimeout(function () { location.href = h; }, 390);
  });

  /* Menú */
  var menu = $('.menu'), nav = $('.menu nav'), bot = $('.menu__abrir'), gr = $$('.menu details'), antes = scrollY;
  function cerrar() { gr.forEach(function (g) { g.open = false; }); }
  function poner(v) { nav.classList.toggle('abierto', v); bot.setAttribute('aria-expanded', v); bot.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú'); d.body.style.overflow = v ? 'hidden' : ''; }
  bot.addEventListener('click', function () { poner(!nav.classList.contains('abierto')); });
  gr.forEach(function (g) {
    g.addEventListener('toggle', function () { if (g.open) gr.forEach(function (o) { if (o !== g) o.open = false; }); });
  });
  d.addEventListener('click', function (e) { if (!menu.contains(e.target)) cerrar(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cerrar(); poner(false); } });

  /* Titulares por palabra */
  function partir(el, cl) {
    var n = 0;
    (function rec(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (h) {
        if (h.nodeType === 1) { rec(h); return; }
        if (h.nodeType !== 3) return;
        var f = d.createDocumentFragment();
        h.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(d.createTextNode(' ')); return; }
          var s = d.createElement('span'); s.className = cl;
          if (cl === 'p') s.textContent = t; else { var i = d.createElement('span'); i.textContent = t; s.appendChild(i); s.style.setProperty('--d', n); }
          n++; f.appendChild(s);
        });
        nodo.replaceChild(f, h);
      });
    })(el);
  }
  if (mov) {
    $$('.sec h2, .cierre h2, .bloque h3').forEach(function (h) { h.classList.remove('rev'); h.classList.add('corte'); });
    $$('.titu.rev, .duda > .rev').forEach(function (e) { e.classList.remove('rev'); });
    ['.preg', '.canales > *', '.tomos > *', '.notas > *', '.par-c > *', '.pildoras > *', '.pie__g > *', '.sec .sub', '.bloque__t > p', '.bloque__f li', '.pase'].forEach(function (q) {
      $$(q).forEach(function (e) { if (e.parentNode.closest('.rev')) return; var k = Array.prototype.indexOf.call(e.parentNode.children, e); e.classList.add('rev'); e.style.setProperty('--e', /pase|sub/.test(q) ? 0 : k % 6); });
    });
  }
  if (mov) $$('.corte').forEach(function (e) { partir(e, 'linea-m'); });

  /* Vida: se activa al verse */
  var piezas = $$('.rev, .corte, .sim, .una');
  if (mov) {
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var sim = e.target.classList.contains('sim'); if (e.target.classList.contains('una') && e.isIntersecting && e.intersectionRatio < .34) return;
        if (e.isIntersecting && (!sim || e.intersectionRatio > .3)) { e.target.classList.add('vivo'); if (!sim) ojo.unobserve(e.target); }
        else if (sim && !e.isIntersecting) e.target.classList.remove('vivo');
        else if (!sim && e.boundingClientRect.top < 0) { e.target.classList.add('vivo'); ojo.unobserve(e.target); }
      });
    }, { threshold: [0, .1, .35], rootMargin: '0px 0px -7% 0px' });
    piezas.forEach(function (p) { ojo.observe(p); });
    // Respaldo: con un deslizamiento muy rapido el observador puede saltarse piezas; al detenerse se muestran las que ya pasaron
    var resto = piezas.filter(function (p) { return !p.classList.contains('sim'); }), tras;
    addEventListener('scroll', function () {
      clearTimeout(tras);
      tras = setTimeout(function () { resto = resto.filter(function (p) { if (!p.classList.contains('vivo') && p.getBoundingClientRect().top < innerHeight * .88) p.classList.add('vivo'); return !p.classList.contains('vivo'); }); }, 110);
    }, { passive: true });
  }

  /* Ruedas de cifras: el número real ya está en el HTML */
  if (mov) $$('[data-cifra]').forEach(function (el) {
    var t = el.dataset.cifra, cola = el.dataset.cola || '';
    el.innerHTML = '<span class="oculta-vista">+' + t + cola + '</span><span aria-hidden="true">+' + t.split('').map(function (c, i) {
      return '<span class="rueda cero" style="--n:' + c + ';--d:' + i + '"><span>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<b>' + k + '</b>'; }).join('') + '</span></span>';
    }).join('') + (cola ? '<small>' + cola + '</small>' : '') + '</span>';
    // Cada dígito ocupa su ancho real, para que el número final no quede separado
    d.fonts.ready.then(function () {
      var m = d.createElement('span'), fz = parseFloat(getComputedStyle(el).fontSize);
      m.style.cssText = 'position:absolute;visibility:hidden;letter-spacing:0'; el.appendChild(m);
      $$('.rueda', el).forEach(function (r) { m.textContent = r.style.getPropertyValue('--n'); r.style.width = (m.getBoundingClientRect().width / fz - .03).toFixed(3) + 'em'; });
      m.remove();
    });
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { $$('.rueda', el).forEach(function (r) { r.classList.remove('cero'); }); o.disconnect(); } }, { threshold: .5 }).observe(el);
  });

  /* ---- Lo que se mueve con el scroll ---- */
  var tareas = [];
  var vh = innerHeight, vw = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== vw || Math.abs(innerHeight - vh) > 140) { vw = innerWidth; vh = innerHeight; } cuadro(); });
  // Avance de 0 a 1 mientras el borde superior de «el» sube de a·vh a b·vh. «sale» recibe el valor en --s
  function sigue(el, a, b, sale) {
    var ult = -1; sale = sale || el;
    tareas.push(function () { var s = lim((a - el.getBoundingClientRect().top / vh) / (a - b), 0, 1); if (s !== ult) { ult = s; sale.style.setProperty('--s', s.toFixed(3)); } });
  }
  if (mov) {
    // Encabezados: parten quietos y se separan en capas al bajar
    $$('.frente, .entrada').forEach(function (h) {
      var f = $('.frente__f, .persona, .toma, .globo, .fig', h) || h;
      tareas.push(function () { var t = f.getBoundingClientRect().top + scrollY, ini = Math.max(0, t - vh * .6); h.style.setProperty('--s', lim((scrollY - ini) / (vh * .8), 0, 1).toFixed(3)); });
    });
    $$('.bloque').forEach(function (b) { sigue(b, 1, .22); });
    $$('.cierre').forEach(function (c) { sigue(c, 1, .3); });
    $$('.cinta').forEach(function (c) { sigue(c, 1, 0); });
    $$('.pie__m').forEach(function (p) { tareas.push(function () { var q = p.getBoundingClientRect(); p.style.setProperty('--s', lim((vh - q.top) / q.height, 0, 1).toFixed(3)); }); });
  }

  /* Hilo: el enredo se ordena una vez, al llegar a él */
  if (mov) $$('.hilo').forEach(function (a) {
    var path = $('path', a), N = 64, E = [], t0;
    for (var i = 0; i < N; i++) { var t = i / (N - 1), f = Math.sin(t * Math.PI), w = t * Math.PI * 2; E.push([t, 500 + (t - .5) * 420 + f * 300 * Math.sin(w * 4.3 + 1), 300 + f * 200 * Math.cos(w * 5.7 + .4), t * 1000, 288]); }
    function dibuja(q) {
      var P = E.map(function (e) { var r = suave(lim(q * 1.7 - (1 - e[0]) * .7, 0, 1)); return [e[1] + (e[3] - e[1]) * r, e[2] + (e[4] - e[2]) * r]; }), s = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
      for (var i = 1; i < N - 1; i++) s += 'Q' + P[i][0].toFixed(1) + ' ' + P[i][1].toFixed(1) + ' ' + ((P[i][0] + P[i + 1][0]) / 2).toFixed(1) + ' ' + ((P[i][1] + P[i + 1][1]) / 2).toFixed(1);
      path.setAttribute('d', s + 'L' + P[N - 1][0].toFixed(1) + ' ' + P[N - 1][1].toFixed(1));
    }
    function paso(t) { t0 = t0 || t; var q = lim((t - t0 - 900) / 2200, 0, 1); dibuja(q); a.classList.toggle('suelta', q > .05); a.classList.toggle('orden', q > .85); if (q < 1) requestAnimationFrame(paso); }
    dibuja(0); new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); requestAnimationFrame(paso); } }, { threshold: .5 }).observe(a);
  });

  var pedido = false;
  function cuadro() {
    pedido = false; var y = scrollY;
    if (!nav.classList.contains('abierto')) { if (Math.abs(y - antes) > 6) { menu.classList.toggle('sube', (y > antes || Date.now() < salto) && y > 500 && !$('.menu details[open]')); antes = y; } }
    tareas.forEach(function (t) { t(); });
  }
  addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } }, { passive: true });
  /* Al saltar con la barra del producto, el menú no tapa el título */
  var salto = 0; $$('.barra-prod span a').forEach(function (a) { a.addEventListener('click', function () { salto = Date.now() + 1600; }); });
  menu.addEventListener('focusin', function () { menu.classList.remove('sube'); });

  /* Cinta continua */
  if (mov) $$('.cinta__pista').forEach(function (p) { $$('img', p).forEach(function (i) { var c = i.cloneNode(); c.alt = ''; p.appendChild(c); }); });

  /* Soluciones que se abren */
  var hs = $$('.hojaso');
  function abrirH(h) { hs.forEach(function (o) { var v = o === h; o.classList.toggle('abierta', v); $('.hojaso__tit', o).setAttribute('aria-expanded', v); }); }
  hs.forEach(function (h) { h.addEventListener('click', function () { abrirH(h); }); if (matchMedia('(hover:hover)').matches) h.addEventListener('pointerenter', function () { abrirH(h); }); });

  /* Pausa con botón: devuelve si está detenido */
  function turno(el, n, ver, T, boton) {
    var i = 0, quieto = !mov, encima = false, visto = false, reloj;
    function pon(k) { i = (k + n) % n; ver(i); plan(); }
    function plan() { clearTimeout(reloj); el.classList.remove('anda'); if (quieto || encima || !visto) return; el.style.setProperty('--t', T + 'ms'); void el.offsetWidth; el.classList.add('anda'); reloj = setTimeout(function () { if (d.hidden) { plan(); return; } pon(i + 1); }, T); }
    function rot() { if (boton) { boton.classList.toggle('parado', quieto); boton.setAttribute('aria-label', quieto ? 'Reproducir' : 'Pausar'); } }
    if (boton) boton.addEventListener('click', function () { quieto = !quieto; rot(); plan(); });
    new IntersectionObserver(function (e) { visto = e[0].isIntersecting; plan(); }, { threshold: .3 }).observe(el); rot();
    return { pon: pon, sobre: function (v) { encima = v; plan(); }, fin: function () { quieto = true; rot(); plan(); } };
  }

  /* Portada: cada producto cambia la escena */
  var fr = $('.frente');
  if (fr) (function () {
    var cs = $$('.frente__c > li', fr), fs = $$('.fig', fr), caja = $('.frente__c', fr);
    var t = turno(fr, cs.length, function (k) { cs.forEach(function (c, i) { c.classList.toggle('on', i === k); }); fs.forEach(function (f, i) { f.classList.toggle('on', i === k); }); if (caja.scrollWidth > caja.clientWidth + 4) caja.scrollTo({ left: cs[k].offsetLeft - caja.offsetLeft - 20, behavior: 'smooth' }); }, 4800, $('.frente__p', fr));
    cs.forEach(function (c, i) { c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { t.pon(i); t.sobre(true); } }); c.addEventListener('pointerleave', function () { t.sobre(false); }); c.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { t.pon(i); t.sobre(true); } }); c.addEventListener('focusout', function () { t.sobre(false); }); });
    if (mov && matchMedia('(pointer:fine)').matches) fr.addEventListener('pointermove', function (e) { fr.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); fr.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); });
  })();

  /* Funciones de cada producto: avanzan solas hasta que eliges una */
  $$('[data-fun]').forEach(function (b) {
    var ls = $$('.bloque__f li', b), vs = $$('.vista', b);
    var t = turno(b, ls.length, function (k) { ls.forEach(function (l, i) { l.classList.toggle('on', i === k); $('button', l).setAttribute('aria-pressed', i === k); }); vs.forEach(function (v, i) { v.classList.toggle('on', i === k); }); }, 4200);
    ls.forEach(function (l, i) { $('button', l).addEventListener('click', function () { t.fin(); t.pon(i); }); });
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') t.sobre(true); }); b.addEventListener('pointerleave', function () { t.sobre(false); });
  });

  /* Antes y después: la línea avanza con el scroll y también se puede arrastrar */
  $$('.cotejo').forEach(function (c) {
    var r = $('input', c), esc = c.closest('.escena'), hoy = $$('.cotejo__a li > div', c), ya = $$('.cotejo__d li', c), x = 50, meta = 50, mano = false, anda = false, cols, y0 = -1;
    function centro(e) { var p = e.closest('li'); return (p.offsetLeft + p.offsetWidth / 2) / c.clientWidth * 100; }
    function medir() { cols = { a: hoy.map(centro), d: ya.map(centro) }; }
    function pinta() {
      c.style.setProperty('--x', x.toFixed(2) + '%'); if (!mov) return;
      hoy.forEach(function (e, i) { var k = suave(lim(1 - (x - cols.a[i]) / 34, 0, 1)); e.style.transform = 'translate(' + k * 34 + 'px,' + k * (i % 2 ? 12 : -12) + 'px) rotate(' + k * (i % 2 ? 9 : -9) + 'deg) scale(' + (1 - k * .14) + ')'; });
      ya.forEach(function (e, i) { var k = suave(lim((cols.d[i] - x) / 24 + .35, 0, 1)); e.style.transform = 'translateY(' + (1 - k) * 34 + 'px) scale(' + (.86 + k * .14) + ')'; });
    }
    function paso() { x += (meta - x) * .16; if (Math.abs(meta - x) < .08) x = meta; if (!mano) r.value = x; pinta(); if (x !== meta) requestAnimationFrame(paso); else anda = false; }
    function va(v) { meta = v; if (!anda && x !== meta) { anda = true; requestAnimationFrame(paso); } }
    r.addEventListener('input', function () { mano = true; if (mov) va(+r.value); else { x = +r.value; pinta(); } });
    addEventListener('resize', function () { medir(); pinta(); }); medir();
    if (!mov) { pinta(); return; }
    x = meta = 96; r.value = 96; pinta();
    tareas.push(function () {
      if (scrollY === y0) return; y0 = scrollY; mano = false;
      var q = esc.getBoundingClientRect(), p = q.height > vh * 1.5 ? -q.top / (q.height - vh) : (vh * .75 - c.getBoundingClientRect().top) / (vh * .6);
      va(96 - lim((p - .06) / .8, 0, 1) * 104);
    });
  });

  /* Preguntas: abren y cierran con altura animada, una a la vez */
  $$('.preg').forEach(function (q) {
    var c = $('.preg__c', q), an;
    function mover(abre) {
      var de = q.open ? c.offsetHeight : 0; if (an) an.cancel();
      if (abre) q.open = true; q.classList.toggle('abierta', abre);
      if (!mov) { q.open = abre; return; }
      an = c.animate([{ height: de + 'px' }, { height: (abre ? c.scrollHeight : 0) + 'px' }], { duration: abre ? 520 : 360, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      an.onfinish = function () { if (!abre) q.open = false; an.cancel(); an = null; };
    }
    q.mover = mover;
    $('summary', q).addEventListener('click', function (e) { e.preventDefault(); var v = !q.classList.contains('abierta'); if (v) $$('.preg.abierta', q.parentNode).forEach(function (o) { o.mover(false); }); mover(v); });
  });

  /* Carruseles: avanzan solos cada 5 s. Al tocarlos esperan un poco más y siguen; el botón de pausa los detiene */
  $$('.pase').forEach(function (c) {
    var p = $('.pase__p', c), ls = $$(':scope > li', p), pts = $('.puntos', c), ctl = $('.pase__ctl', c), ch = $$('.pase__chips button', c), pz = $('.pausa', c), medio = !c.classList.contains('pase--m'),
      T = 5000, X = [], bs = [], n = -1, quieto = !mov || !c.hasAttribute('data-auto'), foco = false, visto = false, hasta = 0, reloj;
    ls.forEach(function (l, i) { l.setAttribute('aria-label', (i + 1) + ' de ' + ls.length); });
    function medir() {
      var f = p.scrollWidth - p.clientWidth, m0 = ls[0].offsetLeft, Y = [];
      ls.forEach(function (l) { var x = Math.round(lim(medio ? l.offsetLeft - (p.clientWidth - l.offsetWidth) / 2 : l.offsetLeft - m0, 0, f)); if (!Y.length || x - Y[Y.length - 1] > 8) Y.push(x); });
      var igual = Y.length === X.length; X = Y; ctl.hidden = X.length < 2;
      if (!igual) { pts.innerHTML = ''; bs = X.map(function (x, i) { var b = d.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.innerHTML = '<i></i>'; b.addEventListener('click', function () { toca(); ir(i); }); pts.appendChild(b); return b; }); n = -1; }
      marcar();
    }
    function ir(i) { p.scrollTo({ left: X[(i + X.length) % X.length], behavior: mov ? 'smooth' : 'auto' }); }
    function marcar() {
      var k = 0; X.forEach(function (x, i) { if (Math.abs(x - p.scrollLeft) < Math.abs(X[k] - p.scrollLeft)) k = i; });
      if (k === n) return; n = k; bs.forEach(function (b, i) { b.classList.toggle('on', i === n); }); if (medio) ls.forEach(function (l, i) { l.classList.toggle('on', i === n); });
      ch.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n); });
      var a = ch[n]; if (a && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - a.parentNode.offsetLeft - 20, behavior: 'smooth' });
      plan();
    }
    function plan() {
      clearTimeout(reloj); c.classList.remove('corre'); if (quieto || !visto || foco || X.length < 2) return;
      var w = Math.max(T, hasta - Date.now()); c.style.setProperty('--t', w + 'ms'); void c.offsetWidth; c.classList.add('corre');
      reloj = setTimeout(function () { if (d.hidden) { plan(); return; } ir(n + 1); }, w);
    }
    function toca() { hasta = Date.now() + 9000; plan(); }
    function rotulo() { if (pz) { pz.classList.toggle('parado', quieto); pz.setAttribute('aria-label', quieto ? 'Reproducir' : 'Pausar'); } }
    if (pz) pz.addEventListener('click', function () { quieto = !quieto; hasta = 0; rotulo(); plan(); });
    $$('[data-ir]', c).forEach(function (b) { b.addEventListener('click', function () { toca(); ir(n + +b.dataset.ir); }); });
    ch.forEach(function (b, i) { b.addEventListener('click', function () { toca(); ir(i); }); });
    p.addEventListener('keydown', function (e) { var s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (s) { e.preventDefault(); ir(n + s); } });
    p.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { foco = true; plan(); } }); p.addEventListener('focusout', function () { foco = false; plan(); });
    p.addEventListener('scroll', function () { requestAnimationFrame(marcar); }, { passive: true });
    var x0, s0, n0, on = false;
    p.addEventListener('pointerdown', function (e) { toca(); if (e.pointerType !== 'mouse' || e.button) return; on = true; x0 = e.clientX; s0 = p.scrollLeft; n0 = n; });
    addEventListener('pointermove', function (e) { if (!on) return; if (Math.abs(e.clientX - x0) > 4) p.classList.add('arrastra'); if (p.classList.contains('arrastra')) p.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', function (e) { if (!on) return; on = false; toca(); var dx = x0 - e.clientX; if (Math.abs(dx) > 40) ir(lim(n === n0 ? n0 + (dx > 0 ? 1 : -1) : n, 0, X.length - 1)); setTimeout(function () { p.classList.remove('arrastra'); }, 450); });
    new IntersectionObserver(function (e) { visto = e[0].isIntersecting; plan(); }, { threshold: .35 }).observe(p);
    c.classList.add('listo'); rotulo(); medir(); addEventListener('resize', medir); addEventListener('load', medir);
  });

  /* Garita: pasa una persona tras otra */
  var gente = [['RQ', 'Rosa Quispe', 'Montajes del Norte', 'Vigente', 'Vigente', 'Aprobada'], ['LH', 'Luis Huamán', 'Transportes Ruta Sur', 'Vencido', 'Vigente', 'Aprobada'], ['AT', 'Ana Torres', 'Limpieza Integral', 'Vigente', 'Vigente', 'Aprobada'], ['JP', 'Jorge Paredes', 'Equipos y Grúas', 'Vigente', 'Vigente', 'Pendiente']];
  $$('.garita').forEach(function (g) {
    var n = 0, t = $('.tarj', g), f = $('.fallo', g);
    function poner1(p) {
      $('.foto', g).textContent = p[0]; $('h4', g).textContent = p[1]; $('small', g).textContent = p[2];
      var ok = true; $$('li .est', g).forEach(function (e, i) { var v = p[i + 3], b = v === 'Vencido' || v === 'Pendiente'; if (b) ok = false; e.className = 'est ' + (b ? 'mal' : 'ok'); e.lastChild.textContent = v; $('use', e).setAttribute('href', b ? '#i-no' : '#i-ok'); });
      f.classList.toggle('no', !ok); $('span', f).textContent = ok ? 'Puede ingresar' : 'No puede ingresar'; $('use', f).setAttribute('href', ok ? '#i-ok' : '#i-no');
    }
    if (!mov) return;
    var visible = false; new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(g);
    setInterval(function () { if (!visible || d.hidden || g.matches(':hover')) return; t.classList.add('sale'); setTimeout(function () { n = (n + 1) % gente.length; poner1(gente[n]); t.classList.remove('sale'); t.classList.add('entra'); void t.offsetWidth; t.classList.remove('entra'); }, 480); }, 3400);
  });

  /* Fondo de la matriz en SSOMA */
  $$('.fondo-m').forEach(function (m) {
    var k = ['#0b7a55', '#c99100', '#c22b2b', '#2358f6', '#00aefd'], h = ''; for (var i = 0; i < 96; i++) h += '<i></i>'; m.innerHTML = h; var c = $$('i', m);
    function luz(e) { e.style.setProperty('--c', k[Math.random() * 5 | 0]); e.classList.add('e'); setTimeout(function () { e.classList.remove('e'); }, 500); }
    if (!mov) { c.forEach(function (e, i) { if (i % 7 === 3) { e.style.setProperty('--c', k[i % 5]); e.classList.add('e'); } }); return; }
    setInterval(function () { if (scrollY < innerHeight && !d.hidden) luz(c[Math.random() * c.length | 0]); }, 700);
    m.parentNode.addEventListener('pointermove', function (e) { var r = m.getBoundingClientRect(), w = c[0].offsetWidth + 8, col = Math.floor((e.clientX - r.left - 8) / w), fi = Math.floor((e.clientY - r.top - 8) / w), n = getComputedStyle(m).gridTemplateColumns.split(' ').length, x = c[fi * n + col]; if (x && !x.classList.contains('e')) luz(x); });
  });

  /* Autodiagnóstico: una pregunta por pantalla */
  $$('.quiz').forEach(function (q) {
    var ls = $$('li[data-sol]', q), fin = $('.quiz__fin', q), v = $('.quiz__v', q), t = $('.quiz__pie span', q), u = $('u', q), pie = $('.quiz__pie', q), n = 0, r = [];
    q.classList.add('js');
    function ver(k, foco) {
      n = k; ls.forEach(function (l, i) { l.classList.toggle('on', i === n); }); v.style.visibility = n ? 'visible' : 'hidden'; u.style.width = n / ls.length * 100 + '%';
      fin.hidden = n < ls.length; q.classList.toggle('fin', n >= ls.length); t.textContent = n < ls.length ? 'Pregunta ' + (n + 1) + ' de ' + ls.length : 'Resultado';
      if (n >= ls.length) {
        var si = r.filter(Boolean).length; $('.quiz__n b', q).textContent = si; $('h3', fin).textContent = si === ls.length ? 'Lo tienes cubierto. Hazlo con menos trabajo.' : 'Myper SSOMA te ayuda con lo que falta:';
        $('ul', fin).innerHTML = ''; ls.forEach(function (l, i) { if (!r[i]) { var x = d.createElement('li'); x.textContent = l.dataset.sol; $('ul', fin).appendChild(x); } }); if (foco) fin.focus({ preventScroll: true });
      } else if (foco) $('button', ls[n]).focus({ preventScroll: true });
    }
    ls.forEach(function (l, i) { $$('button', l).forEach(function (b) { b.addEventListener('click', function () { r[i] = b.dataset.r === '1'; ver(i + 1, true); }); }); });
    v.addEventListener('click', function () { ver(n - 1, true); }); $('.quiz__otra', q).addEventListener('click', function () { r = []; ver(0, true); }); ver(0);
  });

  /* Sectores */
  $$('.sector button').forEach(function (b) {
    function ver() { $$('.sector button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); $$('.logos[data-s]').forEach(function (l) { l.hidden = l.dataset.s !== b.dataset.s; if (!l.hidden && mov) $$('img', l).forEach(function (i, k) { i.animate([{ opacity: 0, transform: 'translateY(24px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: k * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); }); }); }
    b.addEventListener('click', ver);
  });

  /* Blog: filtro y búsqueda */
  var bl = $('.notas');
  if (bl) (function () {
    var cat = '', q = $('.buscar input'), vac = $('#sin'), norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    function filtrar() { var n = 0; $$('article', bl).forEach(function (a) { var ok = (!cat || a.dataset.c === cat) && norm(a.textContent).indexOf(norm(q.value.trim())) >= 0; if (ok) { n++; if (mov && a.classList.contains('fuera')) a.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' }); } a.classList.toggle('fuera', !ok); }); vac.hidden = n > 0; }
    q.addEventListener('input', filtrar);
    $$('.pestanas button').forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.c; $$('.pestanas button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); filtrar(); }); });
  })();

  /* Copiar correo */
  $$('[data-copia]').forEach(function (b) { b.addEventListener('click', function () { var s = $('span', b), t = s.textContent; function fin(m) { s.textContent = m; setTimeout(function () { s.textContent = t; }, 1800); } if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copia).then(function () { fin('Correo copiado'); }, function () { location.href = 'mailto:' + b.dataset.copia; }); else location.href = 'mailto:' + b.dataset.copia; }); });

  /* Demo por pasos (el prototipo no envía nada) */
  var fo = $('#demo');
  if (fo) (function () {
    var ps = $$('.pasof', fo), n = 0, a = new URLSearchParams(location.search).get('area'), r = a && $('input[value="' + a.replace(/\W/g, '') + '"]', fo); if (r) r.checked = true;
    function ir(k) { n = k; ps.forEach(function (p, i) { p.classList.toggle('on', i === n); }); $('.avance i').style.width = (n + 1) * 25 + '%'; var h = $('legend, h2', ps[n]); h.tabIndex = -1; h.focus({ preventScroll: true }); }
    function valida() { var ok = true; $$('input, textarea', ps[n]).forEach(function (i) { var c = i.closest('.campo-f') || i.closest('.acepta-c'); if (!c) return; var v = i.checkValidity(); c.classList.toggle('mal', !v); i.setAttribute('aria-invalid', !v); if (!v && ok) { i.focus(); ok = false; } }); return ok; }
    fo.addEventListener('input', function (e) { var c = e.target.closest('.mal'); if (c && e.target.checkValidity()) c.classList.remove('mal'); });
    fo.addEventListener('submit', function (e) { e.preventDefault(); if (valida()) ir(n + 1); });
    $$('.atras', fo).forEach(function (b) { b.addEventListener('click', function () { ir(n - 1); }); });
  })();
  cuadro(); addEventListener('load', cuadro);
})();
