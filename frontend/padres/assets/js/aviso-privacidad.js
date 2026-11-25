// aviso-privacidad.js — Aviso de Privacidad para el portal de padres.
//
// Diseño no invasivo (premisa del proyecto "cambios mínimos"):
//  - NO modifica ui.js, api.js, narrativa.js, ni el CSS existente.
//  - Todo el modal (HTML + estilos) se construye aquí y se inyecta al DOM.
//  - Solo aparece cuando la pantalla de LOGIN (#loginArea, sin .hidden) está
//    visible. Si hay sesión activa (dashboard), no hace nada.
//  - Es informativo: se cierra con "Entendido", con la X, con Esc o haciendo
//    clic fuera. NUNCA bloquea el funcionamiento del portal.
//  - Envuelto en try/catch: si algo fallara aquí, el portal sigue funcionando.
//
// NOTA para administración escolar: si se desea incluir domicilio o correo
// de contacto en el aviso, editar las líneas del bloque TEXTO_AVISO abajo.
// (Se dejó genérico a propósito para no publicar datos sin confirmar.)

(function () {
  'use strict';

  try {
    var TEXTO_AVISO = [
      { tipo: 'p', html: 'El <strong>Instituto Wilhelm Wundt, S.C.</strong> es responsable del tratamiento de los datos personales de las y los alumnos y de sus madres, padres o tutores que se consultan a través de este portal.' },
      { tipo: 'ul' , html:
          '<li>Datos de identificación del alumno (ID y nombre)</li>' +
          '<li>Calificaciones, niveles y evaluaciones</li>' +
          '<li>Observaciones de competencias y mensajes de maestros</li>' },
      { tipo: 'p', html: '<strong>Finalidad:</strong> que las madres, padres o tutores consulten el avance escolar de su hija o hijo. El portal es de uso exclusivamente informativo y académico.' },
      { tipo: 'p', html: 'No compartimos esta información con terceros ajenos a la escuela. El acceso está protegido por un ID y un PIN de uso personal; le recomendamos no compartir sus datos de acceso.' },
      { tipo: 'p', html: 'Este portal solo almacena su sesión en su propio navegador; no utiliza rastreadores ni publicidad.' }
    ];

    var PIE_AVISO = '';

    var ESTILOS =
      '#wwi-aviso-overlay{' +
      'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
      'padding:1rem;background:rgba(24,24,27,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);' +
      'opacity:0;transition:opacity .2s ease;}' +
      '#wwi-aviso-overlay.wwi-visible{opacity:1;}' +
      '#wwi-aviso-card{background:#ffffff;color:#27272a;border-radius:1rem;max-width:30rem;width:100%;' +
      'max-height:85vh;overflow-y:auto;box-shadow:0 25px 60px rgba(0,0,0,.4);' +
      'transform:translateY(12px) scale(.98);transition:transform .2s ease;}' +
      '#wwi-aviso-overlay.wwi-visible #wwi-aviso-card{transform:translateY(0) scale(1);}' +
      '@media (prefers-reduced-motion: reduce){#wwi-aviso-overlay,#wwi-aviso-card{transition:none;}}' +
      '#wwi-aviso-barra{height:6px;background:linear-gradient(90deg,var(--wundt-guinda,#7a1d2c),var(--wundt-guinda-claro,#9c2a3d));border-radius:1rem 1rem 0 0;}' +
      '#wwi-aviso-cuerpo{padding:1.25rem 1.5rem 1.5rem;}' +
      '#wwi-aviso-titulo{font-size:1.25rem;font-weight:800;color:var(--wundt-guinda,#7a1d2c);margin:0;}' +
      '#wwi-aviso-sub{font-size:.85rem;color:#71717a;margin:.15rem 0 .9rem;}' +
      '#wwi-aviso-cuerpo p{font-size:.875rem;line-height:1.55;margin:0 0 .65rem;}' +
      '#wwi-aviso-cuerpo ul{margin:0 0 .75rem;padding-left:1.2rem;}' +
      '#wwi-aviso-cuerpo li{font-size:.875rem;line-height:1.55;margin:0 0 .25rem;}' +
      '#wwi-aviso-pie{font-size:.75rem;color:#a1a1aa;border-top:1px solid #e4e4e7;padding-top:.75rem;margin:0 !important;}' +
      '#wwi-aviso-btn{width:100%;margin-top:.9rem;padding:.7rem;border:none;border-radius:.75rem;' +
      'background:var(--wundt-guinda,#7a1d2c);color:#ffffff;font-weight:700;font-size:.95rem;cursor:pointer;}' +
      '#wwi-aviso-btn:hover{filter:brightness(1.08);}' +
      '#wwi-aviso-x{position:absolute;top:.55rem;right:.75rem;background:none;border:none;' +
      'font-size:1.25rem;line-height:1;color:#a1a1aa;cursor:pointer;padding:.25rem;}' +
      '#wwi-aviso-x:hover{color:#52525b;}' +
      '#wwi-aviso-card{position:relative;}' +
      '.wwi-aviso-enlace{background:none;border:none;padding:0;margin-top:.5rem;display:block;width:100%;' +
      'text-align:center;font-size:.75rem;color:var(--wundt-guinda,#7a1d2c);text-decoration:underline;cursor:pointer;}' +
      '.wwi-aviso-enlace:hover{color:var(--wundt-guinda-oscuro,#5a1620);}' +
      '@media print{#wwi-aviso-overlay,.wwi-aviso-enlace{display:none !important;}}';

    var overlay = null;
    var yaVistoEstaCarga = false;

    function construir() {
      var style = document.createElement('style');
      style.textContent = ESTILOS;
      document.head.appendChild(style);

      overlay = document.createElement('div');
      overlay.id = 'wwi-aviso-overlay';

      var card = document.createElement('div');
      card.id = 'wwi-aviso-card';

      var barra = document.createElement('div');
      barra.id = 'wwi-aviso-barra';

      var cuerpo = document.createElement('div');
      cuerpo.id = 'wwi-aviso-cuerpo';

      var titulo = document.createElement('h2');
      titulo.id = 'wwi-aviso-titulo';
      titulo.textContent = 'Aviso de Privacidad';

      var sub = document.createElement('p');
      sub.id = 'wwi-aviso-sub';
      sub.textContent = 'Instituto Wilhelm Wundt, S.C.';

      var btnX = document.createElement('button');
      btnX.id = 'wwi-aviso-x';
      btnX.setAttribute('aria-label', 'Cerrar aviso de privacidad');
      btnX.textContent = '×';
      btnX.addEventListener('click', cerrar);

      cuerpo.appendChild(titulo);
      cuerpo.appendChild(sub);

      TEXTO_AVISO.forEach(function (bloque) {
        var el = document.createElement(bloque.tipo);
        el.innerHTML = bloque.html;
        cuerpo.appendChild(el);
      });

      if (PIE_AVISO) {
        var pie = document.createElement('p');
        pie.id = 'wwi-aviso-pie';
        pie.textContent = PIE_AVISO;
        cuerpo.appendChild(pie);
      }

      var btn = document.createElement('button');
      btn.id = 'wwi-aviso-btn';
      btn.textContent = 'Entendido';
      btn.addEventListener('click', cerrar);
      cuerpo.appendChild(btn);

      card.appendChild(btnX);
      card.appendChild(barra);
      card.appendChild(cuerpo);
      overlay.appendChild(card);

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) cerrar();
      });

      return overlay;
    }

    function cerrar() {
      if (!overlay) return;
      overlay.classList.remove('wwi-visible');
      setTimeout(function () {
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        overlay = null;
      }, 200);
      document.removeEventListener('keydown', alEsc);
    }

    function alEsc(e) {
      if (e.key === 'Escape') cerrar();
    }

    function mostrar() {
      if (yaVistoEstaCarga) return;
      yaVistoEstaCarga = true;
      if (!overlay) construir();
      document.body.appendChild(overlay);
      document.addEventListener('keydown', alEsc);
      requestAnimationFrame(function () {
        if (overlay) overlay.classList.add('wwi-visible');
      });
    }

    // Enlace reabrible dentro del login (se oculta solo cuando el login se oculta,
    // porque vive dentro de su subárbol). Si no encuentra el lugar, se omite en silencio.
    function insertarEnlaceLogin() {
      var login = document.getElementById('loginArea');
      if (!login) return;
      var cristal = login.querySelector('.login-glass');
      if (!cristal) return;
      var enlace = document.createElement('button');
      enlace.type = 'button';
      enlace.className = 'wwi-aviso-enlace';
      enlace.textContent = 'Aviso de Privacidad';
      enlace.addEventListener('click', function () {
        yaVistoEstaCarga = false; // permite reabrirlo a voluntad
        mostrar();
      });
      cristal.appendChild(enlace);
    }

    function visible() {
      var login = document.getElementById('loginArea');
      return !!login && !login.classList.contains('hidden');
    }

    function iniciar() {
      insertarEnlaceLogin();
      if (visible()) mostrar();

      // Observa si el login se muestra más adelante (p. ej. tras cerrar sesión).
      var login = document.getElementById('loginArea');
      if (login && window.MutationObserver) {
        new MutationObserver(function () {
          if (visible()) mostrar();
        }).observe(login, { attributes: true, attributeFilter: ['class'] });
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', iniciar);
    } else {
      iniciar();
    }
  } catch (e) {
    // Falla silenciosa: el portal de padres nunca depende de este script.
    if (window.console && console.warn) console.warn('[Aviso privacidad] no activo:', e);
  }
})();
