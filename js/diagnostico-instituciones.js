// Impulsa Digital · Diagnóstico de madurez digital institucional (versión en línea)
// El cálculo ocurre en el navegador: las respuestas no se envían ni se guardan.
// Mismos reactivos, escala y rangos que el PDF (materiales/instituciones/diagnostico.html
// en el repositorio de Alfabetización Digital MX). Si cambias uno, cambia el otro.
(function () {
  var WA = '524431601868';
  var DIMS = [
    { id: 'A', nombre: 'Presencia digital', paquete: 'Presencia institucional', items: [
      'La institución tiene un sitio web propio, con dominio institucional.',
      'El sitio muestra la oferta educativa, el proceso de admisión y datos de contacto actualizados.',
      'El sitio se ve bien y carga rápido en el celular.',
      'El perfil de Google de la institución está verificado, con datos, fotos y horarios al día.'],
      accion: 'Reclama o actualiza el perfil de Google de la institución: datos, horario, fotos y teléfono.' },
    { id: 'B', nombre: 'Comunicación con la comunidad', paquete: 'Presencia institucional', items: [
      'Hay canales oficiales para avisos a familias y estudiantes, no solo grupos personales de WhatsApp.',
      'Las solicitudes de información o de admisión se responden en menos de 24 horas hábiles.',
      'Las redes institucionales se publican con regularidad y con una imagen gráfica consistente.',
      'Familias o estudiantes pueden hacer trámites básicos en línea: preinscripción, solicitudes, citas o pagos.'],
      accion: 'Define un solo canal oficial para avisos y publícalo en la entrada y en redes.' },
    { id: 'C', nombre: 'Competencias digitales docentes', paquete: 'Docencia digital', items: [
      'El personal docente recibió formación en competencias digitales en los últimos 12 meses.',
      'Los docentes recibieron formación específica sobre inteligencia artificial en la enseñanza.',
      'La institución tiene lineamientos escritos sobre el uso de IA por docentes y estudiantes.',
      'Los docentes usan herramientas digitales en sus clases de forma habitual, no excepcional.'],
      accion: 'Comparte con tu claustro el Kit de IA para Docentes gratuito de Alfabetización Digital MX.' },
    { id: 'D', nombre: 'Aulas virtuales y recursos', paquete: 'Campus digital', items: [
      'La institución usa una plataforma común de aulas virtuales (Classroom, Teams, Moodle u otra).',
      'Los materiales de cada curso están organizados en línea y disponibles para los estudiantes.',
      'La institución puede pasar a clases a distancia sin interrupciones ante una contingencia.',
      'Docentes y estudiantes recibieron capacitación para usar la plataforma.'],
      accion: 'Elige una sola plataforma para todo el próximo periodo, aunque al inicio se use poco.' },
    { id: 'E', nombre: 'Gestión, datos y seguridad', paquete: 'cualquiera de los tres paquetes', items: [
      'Calificaciones, listas y expedientes se manejan en un sistema digital, no en archivos sueltos.',
      'Hay un aviso de privacidad vigente que cubre a estudiantes, familias y personal, incluidos menores.',
      'Las cuentas institucionales usan verificación en dos pasos y se cancelan cuando alguien deja la institución.',
      'Se hacen respaldos periódicos de la información institucional.'],
      accion: 'Activa la verificación en dos pasos en las cuentas de dirección y control escolar.' },
    { id: 'F', nombre: 'Formación continua y comunidad', paquete: 'Campus digital', items: [
      'La institución ofrece cursos o talleres a su comunidad: familias, personal o egresados.',
      'Esa formación entrega constancias o reconocimientos verificables.',
      'La institución tiene alianzas o convenios para la formación de su personal.',
      'Hay un plan de transformación digital con una persona responsable.'],
      accion: 'Pregunta a tu comunidad qué curso tomaría: es tu primera oferta de educación continua.' }
  ];
  var NIVELES = [
    { max: 18, nombre: 'Inicial', texto: 'Lo digital depende de esfuerzos individuales. Las familias tienen pocas formas de encontrarte y de comunicarse, y no hay una base común para docentes.', paquete: 'Presencia institucional', detalle: 'Construir la base y ordenar la comunicación, con formación docente básica.' },
    { max: 36, nombre: 'En desarrollo', texto: 'Ya hay piezas funcionando, pero no están conectadas. Los docentes usan herramientas e IA a su manera, sin criterios institucionales.', paquete: 'Docencia digital', detalle: 'Formar al claustro y acordar reglas comunes de uso de IA.' },
    { max: 54, nombre: 'Consolidándose', texto: 'La base es sólida. El reto es la continuidad: aulas virtuales comunes, materiales organizados y oferta para la comunidad.', paquete: 'Campus digital', detalle: 'Integrar plataformas y abrir educación continua, o solo los módulos que te falten.' },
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
    mostrar(total, nivel, subs, bajas);
    track('diagnostico_completado', { nivel: nivel.nombre, puntaje: total });
  });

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
    var msg = 'Hola, hicimos el diagnóstico de madurez digital institucional. Resultado: ' + total + '/72, nivel ' + nivel.nombre + '. ' +
      subs.map(function (x) { return x.d.id + ' ' + x.s; }).join(', ') + '. Queremos agendar la sesión de resultados gratuita.';
    var wa = res.querySelector('[data-r=wa]');
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    wa.onclick = function () { track('clic_whatsapp', { origen: 'diagnostico-resultado', nivel: nivel.nombre }); };
    res.hidden = false;
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    res.focus({ preventScroll: true });
  }
})();
