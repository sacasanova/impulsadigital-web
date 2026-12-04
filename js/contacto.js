// Formulario de contacto · Impulsa Digital
// Mismo patrón que js/diagnostico.js: envío por FormSubmit a contacto@impulsadigital.com.mx
(function () {
  'use strict';

  var ENDPOINT = 'https://formsubmit.co/ajax/afeaf921a7137ed09d8950287f153de2';
  var CONTACT_EMAIL = 'contacto@impulsadigital.com.mx';
  var WA_NUMBER = '524431601868';

  var form = document.getElementById('ctForm');
  if (!form) return;
  var btn = document.getElementById('ctSubmit');
  var alertBox = document.getElementById('ctAlert');
  var statusBox = document.getElementById('ctStatus');
  var fallback = document.getElementById('ctFallback');
  var lastPayload = null;

  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  // Correo válido, o teléfono de 10 dígitos ignorando espacios y guiones
  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }
  function validPhone(s) { return /^\d{10}$/.test(s.replace(/[\s-]/g, '')); }

  function setError(name, msg) {
    var box = document.getElementById('ct-err-' + name);
    var input = form.elements[name];
    if (box) box.textContent = msg;
    if (box) box.closest('.dx-field').classList.add('is-invalid');
    if (input) input.setAttribute('aria-invalid', 'true');
  }
  function clearError(name) {
    var box = document.getElementById('ct-err-' + name);
    var input = form.elements[name];
    if (box) { box.textContent = ''; box.closest('.dx-field').classList.remove('is-invalid'); }
    if (input && input.removeAttribute) input.removeAttribute('aria-invalid');
  }
  form.addEventListener('input', function (e) { if (e.target.name) clearError(e.target.name); });

  // La página de instituciones educativas marca su formulario con data-vertical="educativa"
  var EDU = form.getAttribute('data-vertical') === 'educativa';

  function summary(d) {
    return [
      'CONTACTO — IMPULSA DIGITAL',
      'Nombre: ' + d.nombre,
      'WhatsApp o correo: ' + d.contacto,
      'Me interesa: ' + (d.interes || 'No especificó'),
      (EDU ? 'Mi institución: ' : 'Mi negocio: ') + (d.negocio || 'No especificó')
    ].join('\n');
  }

  function showFallback(text) {
    document.getElementById('ctWa').href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    document.getElementById('ctMail').href = 'mailto:' + CONTACT_EMAIL + '?subject=' +
      encodeURIComponent('Contacto Impulsa Digital') + '&body=' + encodeURIComponent(text);
    fallback.hidden = false;
  }

  function setStatus(kind, title, body, retry) {
    statusBox.hidden = false;
    statusBox.className = 'dx-status is-' + kind;
    statusBox.innerHTML = '<b>' + esc(title) + '</b>' + esc(body) +
      (retry ? '<br><button type="button" class="dx-btn dx-btn-main" id="ctRetry">Reintentar envío →</button>' : '');
    if (retry) document.getElementById('ctRetry').addEventListener('click', send);
  }

  function send() {
    if (!lastPayload) return;
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    setStatus('sending', 'Enviando…', 'Esto toma unos segundos.', false);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(lastPayload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          var ok = res.ok && (data.success === true || data.success === 'true');
          if (!ok) throw new Error(data.message || ('respuesta ' + res.status));
        });
      })
      .then(function () {
        setStatus('ok', 'Mensaje enviado',
          'Ya lo recibimos en Impulsa Digital (' + CONTACT_EMAIL + '). Te buscamos en menos de 24 horas hábiles.', false);
        fallback.hidden = true;
        form.reset();
        lastPayload = null;
        track('envio_formulario');
      })
      .catch(function () {
        setStatus('err', 'No pudimos enviar tu mensaje',
          'Tus datos siguen escritos. Envíanoslos por WhatsApp o correo con los botones de abajo; el mensaje ya está redactado. También puedes reintentar el envío.', true);
        showFallback(lastPayload.message);
        track('error_envio_contacto');
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = 'Enviar →';
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {
      nombre: form.elements.nombre.value.trim(),
      contacto: form.elements.contacto.value.trim(),
      interes: form.elements.interes.value,
      negocio: form.elements.negocio.value.trim()
    };
    clearError('nombre'); clearError('contacto');
    var errs = [];
    if (!d.nombre) errs.push(['nombre', 'Escribe tu nombre.']);
    var isEmail = validEmail(d.contacto);
    if (!d.contacto) errs.push(['contacto', 'Escribe tu WhatsApp o tu correo.']);
    else if (!isEmail && !validPhone(d.contacto)) errs.push(['contacto', 'Escribe un WhatsApp de 10 dígitos o un correo válido.']);
    if (errs.length) {
      errs.forEach(function (x) { setError(x[0], x[1]); });
      alertBox.textContent = errs.length === 1 ? 'Revisa el campo marcado.' : 'Revisa los campos marcados.';
      form.elements[errs[0][0]].focus();
      return;
    }
    alertBox.textContent = '';
    var text = summary(d);
    var p = {
      _subject: 'Nuevo contacto Impulsa Digital' + (EDU ? ' (institución educativa)' : '') + ' — ' + d.nombre,
      _template: 'table',
      _captcha: 'false',
      _honey: form.elements._honey.value,
      nombre: d.nombre,
      contacto: d.contacto,
      interes: d.interes || 'No especificó',
      negocio: d.negocio || 'No especificó',
      vertical: EDU ? 'Educativa' : 'Empresarial',
      message: text
    };
    // Correo de respuesta solo cuando la persona dejó un correo real; con WhatsApp no se manda ninguno.
    if (isEmail) { p.email = d.contacto; p._replyto = d.contacto; }
    lastPayload = p;
    send();
  });
})();
