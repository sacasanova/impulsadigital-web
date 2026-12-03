// Impulsa Digital — comportamiento del sitio
(function () {
  var WA_NUMBER = '524431601868';

  // Medición: envía eventos a Google Analytics solo si está instalado.
  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  // Menú móvil
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('mainNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menú');
      }
    });
  }

  // Enlaces de WhatsApp con mensaje prellenado según el botón
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', function () {
      track('clic_whatsapp', { origen: a.getAttribute('data-origen') || 'general' });
    });
  });

  // Botones de paquete: preseleccionan la opción en el formulario de contacto
  var interesSelect = document.getElementById('ct-interes');
  document.querySelectorAll('[data-interes]').forEach(function (a) {
    a.addEventListener('click', function () {
      var value = a.getAttribute('data-interes');
      if (interesSelect) {
        interesSelect.value = value;
        interesSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      track('clic_paquete', { paquete: value });
    });
  });

  // Año del pie
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
