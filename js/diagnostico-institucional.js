// Impulsa Digital · Diagnóstico de madurez digital institucional (versión en línea)
// El resultado se calcula en el navegador. Solo se envía algo si la persona usa el
// formulario «Recibe tu diagnóstico completo» al final.
// Mismos reactivos, escala y rangos que la versión en PDF (recursos/). Si cambias uno, cambia el otro.
(function () {
  var WA = '524431601868';
  var ENDPOINT = 'https://formsubmit.co/ajax/afeaf921a7137ed09d8950287f153de2';
  var CONTACT_EMAIL = 'contacto@impulsadigital.com.mx';
  var DIMS = [
    { id: 'A', nombre: 'Presencia digital', paquete: 'Impulsa Presencia', items: [
      'La institución tiene un sitio web propio, con dominio institucional.',
      'El sitio muestra la oferta educativa, el proceso de admisión y datos de contacto actualizados.',
      'El sitio se ve bien y carga rápido en el celular.',
      'El perfil de Google de la institución está verificado, con datos, fotos y horarios al día.'],
      accion: 'Reclama o actualiza el perfil de Google de la institución: datos, horario, fotos y teléfono.' },
    { id: 'B', nombre: 'Comunicación con la comunidad', paquete: 'Impulsa Presencia', items: [
      'Hay canales oficiales para avisos a familias y estudiantes, no solo grupos personales de WhatsApp.',
      'Las solicitudes de información o de admisión se responden en menos de 24 horas hábiles.',
      'Las redes institucionales se publican con regularidad y con una imagen gráfica consistente.',
      'Familias o estudiantes pueden hacer trámites básicos en línea: preinscripción, solicitudes, citas o pagos.'],
      accion: 'Define un solo canal oficial para avisos y publícalo en la entrada y en redes.' },
    { id: 'C', nombre: 'Competencias digitales docentes', paquete: 'Impulsa Docencia', items: [
      'El personal docente recibió formación en competencias digitales en los últimos 12 meses.',
      'Los docentes recibieron formación específica sobre inteligencia artificial en la enseñanza.',
      'La institución tiene lineamientos escritos sobre el uso de IA por docentes y estudiantes.',
      'Los docentes usan herramientas digitales en sus clases de forma habitual, no excepcional.'],
      accion: 'Reúne a tu claustro una hora para acordar qué usos de la IA se permiten en tareas y evaluaciones.' },
    { id: 'D', nombre: 'Aulas virtuales y recursos', paquete: 'Impulsa Docencia', items: [
      'La institución usa una plataforma común de aulas virtuales (Classroom, Teams, Moodle u otra).',
      'Los materiales de cada curso están organizados en línea y disponibles para los estudiantes.',
      'La institución puede pasar a clases a distancia sin interrupciones ante una contingencia.',
      'Docentes y estudiantes recibieron capacitación para usar la plataforma.'],
      accion: 'Elige una sola plataforma para todo el próximo periodo, aunque al inicio se use poco.' },
    { id: 'E', nombre: 'Gestión, datos y seguridad', paquete: 'cualquiera de los tres niveles', items: [
      'Calificaciones, listas y expedientes se manejan en un sistema digital, no en archivos sueltos.',
      'Hay un aviso de privacidad vigente que cubre a estudiantes, familias y personal, incluidos menores.',
      'Las cuentas institucionales usan verificación en dos pasos y se cancelan cuando alguien deja la institución.',
      'Se hacen respaldos periódicos de la información institucional.'],
      accion: 'Activa la verificación en dos pasos en las cuentas de dirección y control escolar.' },
    { id: 'F', nombre: 'Formación continua y comunidad', paquete: 'Impulsa Campus', items: [
      'La institución ofrece cursos o talleres a su comunidad: familias, personal o egresados.',
      'Esa formación entrega constancias o reconocimientos verificables.',
      'La institución tiene alianzas o convenios para la formación de su personal.',
      'Hay un plan de transformación digital con una persona responsable.'],
      accion: 'Pregunta a tu comunidad qué curso tomaría: es tu primera oferta de educación continua.' }
  ];
  var NIVELES = [
    { max: 18, nombre: 'Inicial', texto: 'Lo digital depende de esfuerzos individuales. Las familias tienen pocas formas de encontrarte y de comunicarse, y no hay una base común para docentes.', paquete: 'Impulsa Presencia', detalle: 'Construir la base institucional: sitio, correo con dominio propio, perfil de Google y comunicación ordenada.' },
    { max: 36, nombre: 'En desarrollo', texto: 'Ya hay piezas funcionando, pero no están conectadas. Los docentes usan herramientas e IA a su manera, sin criterios institucionales.', paquete: 'Impulsa Docencia', detalle: 'Una plataforma común de aula virtual, formación docente en IA y lineamientos de uso compartidos.' },
    { max: 54, nombre: 'Consolidándose', texto: 'La base es sólida. El reto es la continuidad: procesos en línea, datos para decidir y oferta para la comunidad.', paquete: 'Impulsa Campus', detalle: 'Integrar procesos, analítica de aprendizaje y educación continua, o solo los módulos que te falten.' },
    { max: 72, nombre: 'Referente', texto: 'Tu institución ya trabaja en digital de forma integral. Lo valioso ahora es medir, mantener y compartir lo que funciona.', paquete: 'Acompañamiento puntual', detalle: 'Indicadores, actualización docente y cursos para tu comunidad.' }
  ];
  var ESCALA = ['No existe', 'Iniciado', 'Funciona', 'Consolidado'];

  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }

  // Construye el cuestionario
  var form = document.getElementById('dq');
  if (!form) return;
  var n = 0;
  DIMS.forEach(function (d) {
    var fs = document.createElement('fieldset');
    var lg = document.createElement('legend');
    lg.innerHTML = '<i>' + d.id + '</i>';
    lg.appendChild(document.createTextNode(d.nombre));
    fs.appendChild(lg);
    d.items.forEach(function (texto) {
      n++;
      var row = document.createElement('div');
      row.className = 'item';
      row.id = 'item-' + n;
      var p = document.createElement('p');
      p.id = 'q' + n + '-t';
      p.textContent = n + '. ' + texto;
      var opts = document.createElement('div');
      opts.className = 'opts';
      opts.setAttribute('role', 'radiogroup');
      opts.setAttribute('aria-labelledby', p.id);
      for (var v = 0; v <= 3; v++) {
        var lab = document.createElement('label');
        lab.title = v + ' · ' + ESCALA[v];
        var inp = document.createElement('input');
        inp.type = 'radio'; inp.name = 'q' + n; inp.value = v; inp.setAttribute('aria-label', v + ', ' + ESCALA[v]);
        var sp = document.createElement('span'); sp.textContent = v; sp.setAttribute('aria-hidden', 'true');
        lab.appendChild(inp); lab.appendChild(sp); opts.appendChild(lab);
      }
      row.appendChild(p); row.appendChild(opts); fs.appendChild(row);
    });
    form.insertBefore(fs, document.getElementById('dq-actions'));
  });
  var TOTAL_ITEMS = n;
  var progress = document.getElementById('dq-progress');
  var error = document.getElementById('dq-error');
  var started = false;
  var last = null; // último resultado calculado
  function respondidas() { return form.querySelectorAll('input[type=radio]:checked').length; }
  form.addEventListener('change', function (e) {
    if (!started) { started = true; track('diagnostico_iniciado'); }
    progress.textContent = respondidas() + ' de ' + TOTAL_ITEMS + ' respondidas';
    var row = e.target.closest('.item'); if (row) row.classList.remove('missing');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.hidden = true;
    var faltan = [];
    for (var i = 1; i <= TOTAL_ITEMS; i++) {
      var row = document.getElementById('item-' + i);
      var sel = form.querySelector('input[name=q' + i + ']:checked');
      row.classList.toggle('missing', !sel);
      if (!sel) faltan.push(i);
    }
    if (faltan.length) {
      error.textContent = 'Faltan ' + faltan.length + ' respuestas (preguntas ' + faltan.slice(0, 6).join(', ') + (faltan.length > 6 ? '…' : '') + '). Están marcadas en rojo.';
      error.hidden = false;
      document.getElementById('item-' + faltan[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    // Subtotales por dimensión y total
    var q = 1, total = 0, subs = DIMS.map(function (d) {
      var s = 0;
      d.items.forEach(function () { s += Number(form.querySelector('input[name=q' + q + ']:checked').value); q++; });
      total += s;
      return { d: d, s: s };
    });
    var nivel = NIVELES.filter(function (l) { return total <= l.max; })[0];
    var minS = Math.min.apply(null, subs.map(function (x) { return x.s; }));
    var bajas = subs.filter(function (x) { return x.s === minS; });
    last = { total: total, nivel: nivel, subs: subs, bajas: bajas };
    mostrar(total, nivel, subs, bajas);
    track('diagnostico_completado', { nivel: nivel.nombre, puntaje: total });
  });

  function resumen(r) {
    return 'Resultado: ' + r.total + '/72, nivel ' + r.nivel.nombre + '. Nivel sugerido: ' + r.nivel.paquete + '. ' +
      r.subs.map(function (x) { return x.d.id + ' ' + x.d.nombre + ' ' + x.s + '/12'; }).join(', ') + '.';
  }

  function mostrar(total, nivel, subs, bajas) {
    var res = document.getElementById('resultado');
    res.querySelector('[data-r=score]').innerHTML = total + '<small> / 72</small>';
    res.querySelector('[data-r=nivel]').textContent = nivel.nombre;
    res.querySelector('[data-r=texto]').textContent = nivel.texto;
    var bars = res.querySelector('[data-r=bars]');
    bars.innerHTML = '';
    subs.forEach(function (x) {
      var low = bajas.indexOf(x) !== -1;
      var div = document.createElement('div');
      div.className = 'bar' + (low ? ' low' : '');
      div.innerHTML = '<span></span><div class="track"><div class="fill"></div></div><b></b>';
      div.firstChild.textContent = x.d.id + ' · ' + x.d.nombre;
      div.querySelector('.fill').style.width = Math.round(x.s / 12 * 100) + '%';
      div.lastChild.textContent = x.s + '/12';
      bars.appendChild(div);
    });
    res.querySelector('[data-r=paquete]').textContent = nivel.paquete;
    res.querySelector('[data-r=detalle]').textContent = nivel.detalle;
    var b = bajas[0].d;
    res.querySelector('[data-r=baja]').textContent = bajas.map(function (x) { return x.d.id + ' · ' + x.d.nombre; }).join(' y ');
    res.querySelector('[data-r=accion]').textContent = b.accion;
    res.querySelector('[data-r=modulo]').textContent = 'Se atiende en: ' + b.paquete + '.';
    var msg = 'Hola, hicimos el diagnóstico de madurez digital institucional. ' + resumen(last) + ' Queremos agendar la sesión de resultados gratuita.';
    var wa = res.querySelector('[data-r=wa]');
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    wa.onclick = function () { track('clic_whatsapp', { origen: 'diagnostico-institucional-resultado', nivel: nivel.nombre }); };
    res.hidden = false;
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    res.focus({ preventScroll: true });
  }

  // ---------- Envío opcional del resultado ----------
  var send = document.getElementById('dqSend');
  if (!send) return;
  var status = document.getElementById('dqSendStatus');
  var sendBtn = document.getElementById('dqSendBtn');
  function setStatus(text, err) { status.textContent = text; status.className = 'send-status' + (err ? ' err' : ''); status.hidden = !text; }

  send.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!last) return;
    var f = send.elements;
    var nombre = f.nombre.value.trim(), inst = f.institucion.value.trim(), contacto = f.contacto.value.trim();
    if (!nombre || !inst || !contacto) { setStatus('Escribe tu nombre, el de tu institución y un WhatsApp o correo.', true); return; }
    if (!f.consent.checked) { setStatus('Para enviarlo necesitamos que aceptes el aviso de privacidad.', true); return; }
    if (f._honey.value) return;
    var esCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto);
    var detalle = last.subs.map(function (x) { return x.d.id + ' · ' + x.d.nombre + ': ' + x.s + '/12'; }).join('\n');
    var payload = {
      _subject: 'Diagnóstico institucional — ' + inst + ' (' + last.total + '/72)',
      _template: 'table',
      _captcha: 'false',
      nombre: nombre,
      institucion: inst,
      contacto: contacto,
      puntaje: last.total + ' / 72',
      nivel_madurez: last.nivel.nombre,
      nivel_sugerido: last.nivel.paquete,
      dimension_mas_baja: last.bajas.map(function (x) { return x.d.id + ' · ' + x.d.nombre; }).join(' y '),
      detalle: detalle,
      vertical: 'Educativa'
    };
    if (esCorreo) payload._replyto = contacto;
    sendBtn.disabled = true;
    sendBtn.textContent = 'Enviando…';
    setStatus('', false);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!(res.ok && (data.success === true || data.success === 'true'))) throw new Error('envío');
        });
      })
      .then(function () {
        setStatus('Listo. Recibimos tu resultado en ' + CONTACT_EMAIL + ' y te buscamos en menos de 24 horas hábiles para agendar la sesión de resultados.', false);
        send.querySelectorAll('input').forEach(function (el) { el.disabled = true; });
        sendBtn.style.display = 'none';
        track('diagnostico_enviado', { nivel: last.nivel.nombre, puntaje: last.total });
      })
      .catch(function () {
        setStatus('No pudimos enviarlo. Usa el botón de WhatsApp de arriba: tu resultado ya va escrito en el mensaje.', true);
        sendBtn.disabled = false;
        sendBtn.textContent = 'Reintentar envío';
        track('error_envio_diagnostico_institucional');
      });
  });
})();
