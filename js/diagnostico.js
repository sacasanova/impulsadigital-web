// Formulario de diagnóstico · Impulsa Digital
// Pre-diagnóstico en la misma página y envío automático por FormSubmit a contacto@impulsadigital.com.mx
(function () {
  'use strict';

  var ENDPOINT = 'https://formsubmit.co/ajax/afeaf921a7137ed09d8950287f153de2';
  var CONTACT_EMAIL = 'contacto@impulsadigital.com.mx';
  var WA_NUMBER = '524431601868';

  var form = document.getElementById('dxForm');
  if (!form) return;
  var result = document.getElementById('dxResult');
  var alertBox = document.getElementById('dxAlert');
  var submitBtn = document.getElementById('dxSubmit');
  var pctLabel = document.getElementById('dxPct');
  var pctBar = document.getElementById('dxBar');
  var progress = document.getElementById('dxProgress');
  var urlWrap = document.getElementById('dxUrlWrap');
  var eduWrap = document.getElementById('dxEduWrap');
  var heroTitle = document.getElementById('dx-title');
  var heroText = document.getElementById('dxHeroText');
  var HERO = {
    neg: [heroTitle ? heroTitle.textContent : '', heroText ? heroText.textContent : ''],
    edu: ['¿En qué nivel digital está tu institución?', 'Responde estas preguntas y ve al instante cómo está tu institución y qué nivel te conviene: Presencia, Docencia o Campus.']
  };
  var EDU_GIRO = 'Institución educativa';
  var EDU_KEYS = ['niveles', 'docentes', 'correoinst', 'aula', 'formacion', 'procesos'];

  var lastPayload = null;
  var lastSummary = '';
  var lastNegocio = '';

  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  // ---------- Lectura de respuestas ----------
  function radio(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function checks(name) {
    return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (el) { return el.value; });
  }
  function field(name) {
    var el = form.elements[name];
    return el && typeof el.value === 'string' ? el.value.trim() : '';
  }
  function hasSite() { return radio('sitio').indexOf('Sí') === 0; }
  function isEdu() { return field('giro') === EDU_GIRO; }

  function read() {
    return {
      nombre: field('nombre'), negocio: field('negocio'), ciudad: field('ciudad'),
      whatsapp: field('whatsapp'), correo: field('correo'), giro: field('giro'),
      sitio: radio('sitio'), url: hasSite() ? field('url') : '',
      google: radio('google'), busqueda: radio('busqueda'), encuentran: checks('encuentran'),
      redes: checks('redes'), frecuencia: field('frecuencia'), imagen: field('imagen'),
      wab: radio('wab'), respuesta: radio('respuesta'), funciones: checks('funciones'),
      objetivo: radio('objetivo'), urgencia: field('urgencia'), anuncios: field('anuncios'),
      presupuesto: field('presupuesto'), competidores: field('competidores'), mensaje: field('mensaje'),
      niveles: checks('niveles'), docentes: field('docentes'), correoinst: radio('correoinst'),
      aula: radio('aula'), formacion: radio('formacion'), procesos: radio('procesos'),
      edu: isEdu(),
      consent: form.elements.consent.checked
    };
  }

  // ---------- Avance ----------
  var PROGRESS_KEYS = ['nombre', 'negocio', 'ciudad', 'whatsapp', 'correo', 'giro', 'sitio', 'url', 'google',
    'busqueda', 'encuentran', 'redes', 'frecuencia', 'imagen', 'wab', 'respuesta', 'funciones', 'objetivo',
    'urgencia', 'anuncios', 'presupuesto', 'competidores', 'mensaje', 'consent'].concat(EDU_KEYS);

  function updateProgress() {
    var d = read();
    var total = 0, done = 0;
    PROGRESS_KEYS.forEach(function (k) {
      if (k === 'url' && !hasSite()) return;
      if (EDU_KEYS.indexOf(k) !== -1 && !d.edu) return;
      total++;
      var v = d[k];
      if (Array.isArray(v) ? v.length : !!v) done++;
    });
    var pct = Math.round(done / total * 100);
    pctLabel.textContent = pct + '% completado';
    pctBar.style.width = pct + '%';
    progress.setAttribute('aria-valuenow', String(pct));
  }

  // ---------- Reglas de interfaz ----------
  function syncUrl() {
    var show = hasSite();
    urlWrap.hidden = !show;
    if (!show) form.elements.url.value = '';
  }

  // Preguntas de instituciones educativas: se muestran solo si el tipo de proyecto es «Institución educativa»
  function syncEdu() {
    var show = isEdu();
    eduWrap.hidden = !show;
    if (!show) {
      eduWrap.querySelectorAll('input').forEach(function (el) { el.checked = false; });
      eduWrap.querySelectorAll('select').forEach(function (el) { el.value = ''; });
    }
    var copy = show ? HERO.edu : HERO.neg;
    if (heroTitle) heroTitle.textContent = copy[0];
    if (heroText) heroText.textContent = copy[1];
    // Numeración de secciones visibles
    var n = 0;
    form.querySelectorAll('.dx-sec').forEach(function (sec) {
      var badge = sec.querySelector('.dx-sec-head .n');
      if (!badge || sec.hidden) return;
      badge.textContent = String(++n);
    });
  }

  // «Ninguna» excluye al resto de las redes
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'redes') {
      var boxes = form.querySelectorAll('input[name="redes"]');
      if (t.value === 'Ninguna' && t.checked) {
        boxes.forEach(function (b) { if (b !== t) b.checked = false; });
      } else if (t.checked) {
        boxes.forEach(function (b) { if (b.value === 'Ninguna') b.checked = false; });
      }
    }
    if (t.name === 'sitio') syncUrl();
    if (t.name === 'giro') syncEdu();
    clearError(t.name);
    updateProgress();
  });
  form.addEventListener('input', function (e) { clearError(e.target.name); updateProgress(); });

  // ---------- Validación ----------
  function errorBox(name) { return document.getElementById('err-' + name); }
  function holder(name) {
    var box = errorBox(name);
    return box ? box.closest('.dx-field, .dx-q') : null;
  }
  function setError(name, msg) {
    var box = errorBox(name), h = holder(name);
    if (box) box.textContent = msg;
    if (h) h.classList.add('is-invalid');
    var el = form.elements[name];
    if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true');
  }
  function clearError(name) {
    if (!name) return;
    var box = errorBox(name), h = holder(name);
    if (box) box.textContent = '';
    if (h) h.classList.remove('is-invalid');
    var el = form.elements[name];
    if (el && el.removeAttribute) el.removeAttribute('aria-invalid');
  }

  function digits(s) { return s.replace(/\D/g, ''); }
  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }
  function validUrl(s) { return /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(s); }

  function validate(d) {
    var errs = [];
    if (!d.nombre) errs.push(['nombre', 'Escribe tu nombre completo.']);
    if (!d.negocio) errs.push(['negocio', 'Escribe el nombre de tu negocio o institución.']);
    if (!d.ciudad) errs.push(['ciudad', 'Escribe tu ciudad y estado.']);
    if (!d.whatsapp) errs.push(['whatsapp', 'Escribe tu WhatsApp.']);
    else if (digits(d.whatsapp).length !== 10) errs.push(['whatsapp', 'El WhatsApp debe tener 10 dígitos.']);
    if (d.correo && !validEmail(d.correo)) errs.push(['correo', 'Revisa el correo: parece incompleto.']);
    if (d.url && !validUrl(d.url)) errs.push(['url', 'Revisa la dirección de tu sitio, por ejemplo www.minegocio.com.']);
    if (!d.objetivo) errs.push(['objetivo', 'Elige qué quieres lograr primero.']);
    if (!d.consent) errs.push(['consent', 'Necesitamos tu autorización para preparar tu diagnóstico.']);
    return errs;
  }

  // ---------- Puntajes ----------
  function pick(map, v) { return map[v] || 0; }
  function scores(d) {
    var p1 = pick({ 'Sí, verificado y completo': 40, 'Sí, incompleto': 22, 'No lo sé': 6, 'No tengo': 0 }, d.google) +
      pick({ 'Sí, funciona bien': 35, 'Sí, desactualizado': 16, 'No tengo': 0 }, d.sitio) +
      pick({ 'Entre los primeros': 25, 'Abajo': 12 }, d.busqueda);
    var nRedes = d.redes.filter(function (r) { return r !== 'Ninguna'; }).length;
    var p2 = Math.min(nRedes, 3) / 3 * 30 +
      pick({ 'Casi todos los días': 35, '2-3 por semana': 28, '1-2 al mes': 14, 'Casi nunca': 5, 'No publico': 0 }, d.frecuencia) +
      pick({ 'Sí, consistente': 35, 'Más o menos': 18, 'Cada lugar dice algo distinto': 6, 'No tengo logo ni fotos': 0 }, d.imagen);
    var p3 = pick({ 'Business': 35, 'Personal': 15, 'No uso para el negocio': 0 }, d.wab) +
      pick({ '<1 hora': 35, 'El mismo día': 24, 'Al día siguiente o más': 10, 'A veces sin respuesta': 0 }, d.respuesta) +
      Math.min(d.encuentran.length, 3) / 3 * 15 +
      (d.funciones.length ? 15 : 0);
    return [Math.round(p1), Math.round(p2), Math.round(p3)];
  }
  function level(p) {
    if (p >= 70) return { cls: 'good', text: 'Buena base' };
    if (p >= 40) return { cls: 'mid', text: 'Con huecos' };
    return { cls: 'bad', text: 'Urgencia' };
  }

  var PILLARS = ['Que te encuentren', 'Que te vean bien', 'Que te escriban'];
  var START = [
    'Empieza por que te encuentren: un Perfil de Empresa en Google completo y un sitio web propio son la base para que te busquen y te elijan.',
    'Empieza por tu imagen: logo, fotos e información iguales en todos lados, y publicaciones constantes en las redes que ya usas.',
    'Empieza por facilitar el contacto: WhatsApp Business, respuestas el mismo día y un botón de contacto visible.'
  ];
  var ROUTES = {
    'Aulas virtuales y formación': 'Tu proyecto avanza en dos frentes: Impulsa Digital construye tu sitio y tus aulas virtuales; Alfabetización Digital MX forma a tu equipo o comunidad y entrega las constancias.',
    'Proyecto completo de transformación digital': 'Tu proyecto avanza en dos frentes: Impulsa Digital construye tu sitio y tus aulas virtuales; Alfabetización Digital MX forma a tu equipo o comunidad y entrega las constancias.',
    'Que me encuentren en Google': 'Tu primer paso: crear o completar tu Perfil de Empresa en Google para aparecer en búsquedas y en Maps.',
    'Vender, reservar o cotizar en línea': 'Tu primer paso: un sitio con cotizaciones o reservas en línea, conectado a WhatsApp para cerrar la venta.'
  };

  // Nivel recomendado para instituciones educativas
  var EDU_LEVELS = {
    'Impulsa Presencia': 'Tu primer paso es la presencia institucional: sitio web, correo con dominio propio y perfil de Google, para que las familias o participantes te encuentren y confíen.',
    'Impulsa Docencia': 'Tu base institucional está en orden. El siguiente paso es una plataforma de aula virtual común y la formación de tus docentes en inteligencia artificial y competencia digital.',
    'Impulsa Campus': 'Ya tienen presencia y docencia digital. El siguiente paso es integrar todo en un campus virtual: procesos en línea, constancias automáticas y analítica de aprendizaje.'
  };
  function eduLevel(d) {
    var presencia = d.sitio === 'Sí, funciona bien' && d.correoinst === 'Sí, para todo el personal';
    var docencia = d.aula && d.aula !== 'No usamos' && d.formacion === 'Sí, en el último año';
    if (!presencia) return 'Impulsa Presencia';
    if (!docencia) return 'Impulsa Docencia';
    return 'Impulsa Campus';
  }

  // ---------- Resumen en texto plano (Anexo) ----------
  function list(a) { return a.length ? a.join(', ') : 'Sin respuesta'; }
  function val(s) { return s || 'Sin respuesta'; }
  function summary(d, s) {
    var edu = d.edu ? [
      'MI INSTITUCIÓN — nivel recomendado: ' + eduLevel(d),
      'Niveles o programas: ' + list(d.niveles),
      'Docentes o instructores: ' + val(d.docentes),
      'Correo institucional: ' + val(d.correoinst),
      'Aula virtual: ' + val(d.aula),
      'Formación docente en IA y herramientas digitales: ' + val(d.formacion),
      'Inscripciones, avisos y constancias: ' + val(d.procesos)
    ] : [];
    return [
      'DIAGNÓSTICO — IMPULSA DIGITAL',
      '--------------------------------',
      'Nombre: ' + val(d.nombre),
      'Negocio / institución: ' + val(d.negocio),
      'Tipo de proyecto: ' + val(d.giro),
      'Ciudad: ' + val(d.ciudad),
      'WhatsApp: ' + val(d.whatsapp),
      'Correo: ' + val(d.correo)
    ].concat(edu, [
      'QUE TE ENCUENTREN — ' + s[0] + '%',
      'Sitio web: ' + val(d.sitio) + (d.url ? ' (' + d.url + ')' : ''),
      'Perfil de Google: ' + val(d.google),
      'Búsqueda en Google: ' + val(d.busqueda),
      'Me encuentran por: ' + list(d.encuentran),
      'QUE TE VEAN BIEN — ' + s[1] + '%',
      'Redes: ' + list(d.redes),
      'Frecuencia de publicación: ' + val(d.frecuencia),
      'Imagen e información: ' + val(d.imagen),
      'QUE TE ESCRIBAN — ' + s[2] + '%',
      'WhatsApp: ' + val(d.wab),
      'Tiempo de respuesta: ' + val(d.respuesta),
      'Funciones que necesito: ' + list(d.funciones),
      'MI PROYECTO',
      'Objetivo principal: ' + val(d.objetivo),
      'Urgencia: ' + val(d.urgencia),
      'Anuncios: ' + val(d.anuncios),
      'Presupuesto mensual: ' + val(d.presupuesto),
      'Competencia: ' + val(d.competidores),
      'Comentarios: ' + val(d.mensaje)
    ]).join('\n');
  }

  function buildPayload(d, s, text) {
    var p = {
      _subject: 'Nuevo diagnóstico Impulsa Digital' + (d.edu ? ' (institución educativa)' : '') + ' — ' + d.negocio,
      _template: 'table',
      _captcha: 'false',
      name: d.nombre,
      negocio: d.negocio,
      tipo_proyecto: val(d.giro),
      ciudad: d.ciudad,
      whatsapp: d.whatsapp,
      correo_contacto: d.correo || 'No lo dio',
      puntaje_encuentren: s[0] + '%',
      puntaje_vean_bien: s[1] + '%',
      puntaje_escriban: s[2] + '%',
      sitio_web: val(d.sitio) + (d.url ? ' (' + d.url + ')' : ''),
      perfil_google: val(d.google),
      busqueda_google: val(d.busqueda),
      encuentran_por: list(d.encuentran),
      redes: list(d.redes),
      frecuencia: val(d.frecuencia),
      imagen: val(d.imagen),
      whatsapp_tipo: val(d.wab),
      tiempo_respuesta: val(d.respuesta),
      funciones: list(d.funciones),
      objetivo: d.objetivo,
      urgencia: val(d.urgencia),
      anuncios: val(d.anuncios),
      presupuesto: val(d.presupuesto),
      competencia: val(d.competidores),
      message: text
    };
    if (d.edu) {
      p.nivel_recomendado = eduLevel(d);
      p.niveles_educativos = list(d.niveles);
      p.docentes = val(d.docentes);
      p.correo_institucional = val(d.correoinst);
      p.aula_virtual = val(d.aula);
      p.formacion_docente = val(d.formacion);
      p.procesos = val(d.procesos);
    }
    // Correo de respuesta solo cuando la persona dejó un correo real; sin correo no se manda ninguno.
    if (d.correo) { p.email = d.correo; p._replyto = d.correo; }
    var honey = form.elements._honey;
    if (honey && honey.value) p._honey = honey.value;
    return p;
  }

  // ---------- Resultado ----------
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function renderResult(d, s, text) {
    document.getElementById('dxResultTitle').textContent = 'Pre-diagnóstico de ' + d.negocio;
    var html = '';
    s.forEach(function (p, i) {
      var l = level(p);
      html += '<div class="dx-score ' + l.cls + '"><small>' + PILLARS[i] + '</small><strong>' + p + '%</strong>' +
        '<div class="bar" role="img" aria-label="' + p + ' por ciento"><i style="width:' + p + '%"></i></div>' +
        '<span class="dx-level">' + l.text + '</span></div>';
    });
    document.getElementById('dxScores').innerHTML = html;

    var min = Math.min.apply(null, s), weakest = s.indexOf(min);
    var v = '<h3>Por dónde empezar</h3><p>' + esc(START[weakest]) + '</p>';
    if (d.edu) {
      var lvl = eduLevel(d);
      v += '<p><strong>Nivel recomendado: ' + esc(lvl) + '.</strong> ' + esc(EDU_LEVELS[lvl]) + '</p>';
    } else if (ROUTES[d.objetivo]) v += '<p>' + esc(ROUTES[d.objetivo]) + '</p>';
    v += '<p>Este es un pre-diagnóstico automático. En un máximo de cinco días hábiles te enviamos el diagnóstico completo.</p>';
    document.getElementById('dxVerdict').innerHTML = v;

    document.getElementById('dxSummaryText').textContent = text;
    var wa = document.getElementById('dxWa');
    wa.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    var mail = document.getElementById('dxMail');
    mail.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Diagnóstico Impulsa Digital — ' + d.negocio) +
      '&body=' + encodeURIComponent(text);
    result.hidden = false;
  }

  // ---------- Envío ----------
  var statusBox = document.getElementById('dxStatus');
  function setStatus(kind, title, body, retry) {
    statusBox.className = 'dx-status is-' + kind;
    statusBox.innerHTML = '<b>' + esc(title) + '</b>' + esc(body) +
      (retry ? '<br><button type="button" class="dx-btn dx-btn-main" id="dxRetry">Reintentar envío →</button>' : '');
    if (retry) document.getElementById('dxRetry').addEventListener('click', send);
  }

  function send() {
    if (!lastPayload) return;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando tu diagnóstico…';
    setStatus('sending', 'Enviando tu diagnóstico…', 'Esto toma unos segundos.', false);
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
        setStatus('ok', 'Diagnóstico enviado',
          'Ya lo recibimos en Impulsa Digital (' + CONTACT_EMAIL + '). Te contactaremos por WhatsApp o correo para entregarte tu diagnóstico completo.', false);
        track('envio_diagnostico', { objetivo: lastPayload.objetivo });
      })
      .catch(function () {
        setStatus('err', 'No pudimos enviar tu diagnóstico automáticamente',
          'Tus respuestas no se perdieron. Envíanoslas con el botón de WhatsApp o de correo de abajo; el resumen ya está listo. También puedes reintentar el envío.', true);
        track('error_envio_diagnostico');
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar mi diagnóstico →';
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = read();
    PROGRESS_KEYS.forEach(clearError);
    var errs = validate(d);
    if (errs.length) {
      errs.forEach(function (x) { setError(x[0], x[1]); });
      alertBox.textContent = errs.length === 1
        ? 'Falta un dato para enviar tu diagnóstico. Revisa el campo marcado.'
        : 'Faltan ' + errs.length + ' datos para enviar tu diagnóstico. Revisa los campos marcados.';
      var first = form.elements[errs[0][0]];
      var target = first && first.length && !first.tagName ? first[0] : first;
      if (target && target.focus) { target.focus({ preventScroll: true }); }
      (holder(errs[0][0]) || form).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    alertBox.textContent = '';
    var s = scores(d);
    var text = summary(d, s);
    lastSummary = text;
    lastNegocio = d.negocio;
    lastPayload = buildPayload(d, s, text);
    renderResult(d, s, text);
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    send();
  });

  // ---------- Botones del resumen ----------
  var msg = document.getElementById('dxActionsMsg');
  document.getElementById('dxCopy').addEventListener('click', function () {
    function fallback() {
      var range = document.createRange();
      range.selectNodeContents(document.getElementById('dxSummaryText'));
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      msg.textContent = 'Texto seleccionado: cópialo con Ctrl+C.';
    }
    try {
      navigator.clipboard.writeText(lastSummary).then(function () { msg.textContent = 'Resumen copiado.'; }, fallback);
    } catch (err) { fallback(); }
  });
  document.getElementById('dxDownload').addEventListener('click', function () {
    var blob = new Blob([lastSummary], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'diagnostico-' + (lastNegocio || 'impulsa').toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi, '-').replace(/^-|-$/g, '') + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    msg.textContent = 'Resumen descargado.';
  });
  document.getElementById('dxEdit').addEventListener('click', function () {
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var first = form.elements.nombre; if (first) first.focus({ preventScroll: true });
  });

  // ?tipo=institucion preselecciona «Institución educativa» (enlaces desde educacion.html)
  if (/[?&]tipo=institucion\b/.test(window.location.search)) form.elements.giro.value = EDU_GIRO;

  syncUrl();
  syncEdu();
  updateProgress();
})();
