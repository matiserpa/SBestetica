/* Silvina Benítez · Dermocosmiatra: interacciones y medición. Sin dependencias. */
(function () {
  'use strict';

  var WHATSAPP = '5491169370019';
  var MENSAJE_BASE = 'Hola Silvina, quiero reservar mi primera consulta.';
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Medición (GTM opcional) ---------- */
  window.dataLayer = window.dataLayer || [];
  function medir(evento, datos) {
    var payload = { event: evento };
    for (var k in datos) payload[k] = datos[k];
    window.dataLayer.push(payload);
  }
  var gtmMeta = document.querySelector('meta[name="gtm-id"]');
  var gtmId = gtmMeta && gtmMeta.content.trim();
  var esVistaPrevia = /deploy-preview-|--/.test(location.hostname) || location.hostname === 'localhost' || location.protocol === 'file:';
  if (gtmId && !esVistaPrevia) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
    document.head.appendChild(s);
  }

  /* ---------- Links de WhatsApp con el mensaje ya escrito ---------- */
  function linkWhatsApp(texto) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto || MENSAJE_BASE);
  }
  function prepararLink(a) {
    a.href = linkWhatsApp(a.getAttribute('data-wa-texto'));
    a.target = '_blank';
    a.rel = 'noopener';
  }
  document.querySelectorAll('[data-wa]').forEach(prepararLink);

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    if (a.hasAttribute('data-wa')) {
      medir('whatsapp_click', { origen: a.getAttribute('data-origen') || 'sin-origen' });
    } else if (a.hostname && a.hostname.indexOf('instagram.com') !== -1) {
      medir('instagram_click', { origen: a.getAttribute('data-origen') || 'link' });
    }
  });

  /* ---------- Header: borde al scrollear ---------- */
  var header = document.getElementById('header');
  var barra = document.querySelector('.barra-reserva');
  var hero = document.getElementById('inicio');
  function alScrollear() {
    var y = window.scrollY;
    header.classList.toggle('con-borde', y > 8);
    if (barra && hero) barra.classList.toggle('visible', y > hero.offsetHeight * 0.6);
  }
  window.addEventListener('scroll', alScrollear, { passive: true });
  alScrollear();

  /* ---------- Menú de celular ---------- */
  var menuBoton = document.querySelector('.menu-boton');
  var menu = document.getElementById('menu');
  function cerrarMenu() {
    menu.hidden = true;
    menuBoton.setAttribute('aria-expanded', 'false');
    menuBoton.setAttribute('aria-label', 'Abrir menú');
    menuBoton.querySelector('use').setAttribute('href', '#i-menu');
  }
  menuBoton.addEventListener('click', function () {
    var abrir = menu.hidden;
    menu.hidden = !abrir;
    menuBoton.setAttribute('aria-expanded', String(abrir));
    menuBoton.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    menuBoton.querySelector('use').setAttribute('href', abrir ? '#i-cerrar' : '#i-menu');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { cerrarMenu(); menuBoton.focus(); } });

  /* ---------- Diagnóstico rápido ---------- */
  var DIAG = {
    acne: {
      eyebrow: 'Si te preocupa el acné', objeto: 'el acné',
      titulo: 'Primero entendemos qué lo provoca.',
      texto: 'El acné no se resuelve con el producto de moda. Vemos cómo está tu piel hoy, qué la empeora y armamos un plan entre gabinete y casa.',
      chips: ['Limpieza facial profunda', 'Peeling', 'Rutina en casa']
    },
    manchas: {
      eyebrow: 'Si te preocupan las manchas', objeto: 'las manchas',
      titulo: 'Constancia y protección, todos los días.',
      texto: 'Las manchas necesitan un plan sostenido. Combinamos tratamientos en gabinete con el cuidado diario, empezando por el protector solar.',
      chips: ['Peeling', 'Vitamina C', 'Protector solar']
    },
    firmeza: {
      eyebrow: 'Si te preocupan la firmeza y las arrugas', objeto: 'la firmeza y las arrugas',
      titulo: 'Textura y firmeza, sin cambiar tus rasgos.',
      texto: 'Trabajamos la calidad de la piel para que se vea más firme y luminosa, con protocolos que respetan tus tiempos.',
      chips: ['Microneedling premium', 'Dermapen', 'Radiofrecuencia']
    },
    apagada: {
      eyebrow: 'Si te preocupa la piel apagada', objeto: 'la piel apagada',
      titulo: 'Agua y luz para una piel cansada.',
      texto: 'Cuando la piel se ve opaca o deshidratada, la renovamos y la nutrimos para que recupere su brillo natural.',
      chips: ['Alquimia hydrapeel', 'Electroporación', 'Limpieza facial']
    },
    sensible: {
      eyebrow: 'Si te preocupa la piel sensible', objeto: 'la piel sensible',
      titulo: 'Lo primero es no irritarla.',
      texto: 'Si tenés piel sensible o rosácea, empezamos por una evaluación tranquila y elegimos solo lo que tu piel tolera bien.',
      chips: ['Primera consulta', 'Rutina suave en casa']
    }
  };
  var panel = document.querySelector('.diag__panel');
  var botonDiag = document.querySelector('[data-diag-boton]');
  function campo(nombre) { return panel.querySelector('[data-diag-campo="' + nombre + '"]'); }
  function mostrarDiag(clave, animar) {
    var d = DIAG[clave];
    if (!d) return;
    campo('eyebrow').textContent = d.eyebrow;
    campo('titulo').textContent = d.titulo;
    campo('texto').textContent = d.texto;
    var ul = campo('chips');
    ul.innerHTML = '';
    d.chips.forEach(function (c) {
      var li = document.createElement('li');
      li.className = 'chip chip--crema';
      li.textContent = c;
      ul.appendChild(li);
    });
    botonDiag.setAttribute('data-wa-texto', MENSAJE_BASE + ' Lo que me preocupa: ' + d.objeto + '.');
    botonDiag.setAttribute('data-origen', 'diagnostico-' + clave);
    prepararLink(botonDiag);
    if (animar && !reducido) {
      panel.classList.remove('cambia');
      void panel.offsetWidth;
      panel.classList.add('cambia');
    }
  }
  document.querySelectorAll('.diag__opcion').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.diag__opcion').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      mostrarDiag(b.getAttribute('data-diag'), true);
      medir('diagnostico_elegido', { preocupacion: b.getAttribute('data-diag') });
    });
  });
  mostrarDiag('acne', false);

  /* ---------- Cifras que cuentan ---------- */
  var cifras = document.querySelectorAll('[data-contar]');
  if (!reducido && 'IntersectionObserver' in window) {
    cifras.forEach(function (el) { el.textContent = (el.getAttribute('data-prefijo') || '') + '0'; });
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, fin = +el.getAttribute('data-contar'), pre = el.getAttribute('data-prefijo') || '', t0 = null;
        function paso(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1200, 1);
          el.textContent = pre + Math.round(fin * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(paso);
        }
        requestAnimationFrame(paso);
      });
    }, { threshold: 0.6 });
    cifras.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Saludo del WhatsApp flotante (a los 3 s, una vez por visita) ---------- */
  var saludo = document.getElementById('wa-saludo');
  if (saludo && window.matchMedia('(min-width: 761px)').matches) {
    var visto = false;
    try { visto = sessionStorage.getItem('sb-saludo') === '1'; } catch (e) {}
    // El saludo sale a los 3 s, pero recién cuando la foto del hero ya no está detrás (no la tapa).
    var listo = false;
    function intentarSaludo() {
      if (visto || !listo || !saludo.hidden) return;
      if (window.scrollY > hero.offsetHeight * 0.8) {
        saludo.hidden = false;
        window.removeEventListener('scroll', intentarSaludo);
      }
    }
    if (!visto) {
      setTimeout(function () { listo = true; intentarSaludo(); }, 3000);
      window.addEventListener('scroll', intentarSaludo, { passive: true });
    }
    saludo.querySelector('.wa-flotante__cerrar').addEventListener('click', function () {
      saludo.hidden = true;
      try { sessionStorage.setItem('sb-saludo', '1'); } catch (e) {}
    });
  }
})();
