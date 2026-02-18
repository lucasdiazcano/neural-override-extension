// ============================================================
// REBOOT FRICTION LAYER v3.0 — Content Script
// ============================================================

// ---- Párrafos Psicoeducativos ----
const psychoEd = [
  { title: "El Secuestro Dopaminérgico", text: "Tu sistema mesolímbico está siendo secuestrado. Las redes sociales explotan el mismo circuito de recompensa que las drogas: el núcleo accumbens libera dopamina anticipatoria que crea un ciclo de 'querer' sin 'gustar'. Cada scroll es un tiro de la máquina tragamonedas — recompensa variable que tu cerebro no puede resistir sin intervención consciente." },
  { title: "DeltaFosB: La Proteína del Hábito", text: "Con cada sesión de consumo compulsivo, tu cerebro acumula DeltaFosB — una proteína que literalmente remodela las conexiones sinápticas en tu circuito de recompensa. Es un interruptor molecular: una vez activado, sensibiliza tu cerebro al estímulo adictivo durante semanas o meses. Estás construyendo autopistas neuronales hacia el contenido que intentas evitar." },
  { title: "Hipofrontalidad: Frenos Rotos", text: "La exposición crónica a estímulos supranormales reduce la actividad de tu corteza prefrontal — el área responsable del control de impulsos y la planificación a largo plazo. Es como conducir un auto con el acelerador pegado y sin frenos. Cada vez que cedes, debilitas un poco más tu capacidad de decir 'no' la próxima vez." },
  { title: "Downregulation de Receptores D2", text: "Tu cerebro tiene un mecanismo de autoprotección: cuando recibe demasiada dopamina, reduce el número de receptores D2. El resultado es devastador — necesitas más estímulo para sentir lo mismo (tolerancia), y el mundo real se vuelve gris y aburrido (anhedonia). Estás literalmente apagando tu capacidad de sentir placer natural." },
  { title: "El Ciclo Binge-Regret", text: "El patrón es predecible neurológicamente: impulso → consumo → dopamina → crash → culpa → estrés → cortisol → búsqueda de alivio → impulso. Es un bucle de retroalimentación negativa que se auto-refuerza. La única forma de romperlo es insertar fricción en el punto de impulso — exactamente lo que está pasando ahora." },
  { title: "Neuroplasticidad: Tu Cerebro se Remodela", text: "La neuroplasticidad trabaja en ambas direcciones. Cada vez que cedes al impulso, fortaleces las conexiones neuronales de la adicción. Pero cada vez que resistes, fortaleces las redes de autocontrol. Este momento de espera no es pérdida de tiempo — es entrenamiento activo de tu corteza prefrontal. Estás literalmente recableando tu cerebro." },
  { title: "Wanting vs Liking: La Trampa", text: "El neurocientífico Kent Berridge descubrió algo crucial: el 'querer' (wanting) y el 'gustar' (liking) son sistemas cerebrales separados. La adicción amplifica enormemente el wanting sin aumentar el liking. Por eso sientes un impulso intenso de entrar, pero la experiencia real rara vez satisface. Estás persiguiendo un fantasma neurológico." },
  { title: "La Ventana de los 90 Segundos", text: "La neurocientífica Jill Bolte Taylor descubrió que la respuesta emocional automática dura aproximadamente 90 segundos. Después de eso, cualquier emoción restante es mantenida por tus propios pensamientos. Si puedes surfear esta espera sin ceder, la urgencia biológica literalmente se disipa." },
  { title: "Cortisol y el Ciclo del Estrés", text: "El consumo compulsivo digital eleva crónicamente tus niveles de cortisol — la hormona del estrés. El estrés te empuja a buscar alivio rápido (dopamina barata), que a su vez genera más estrés cuando termina. Tu sistema HPA queda desregulado, afectando tu sueño, inmunidad y estado emocional." },
  { title: "El Default Mode Network", text: "Cuando tu cerebro no está enfocado en una tarea, activa la Red por Defecto (DMN) — responsable de la auto-reflexión, creatividad y planificación. El consumo constante de contenido corto impide que esta red se active. Estás privando a tu cerebro de su modo más creativo. El aburrimiento no es tu enemigo — es el laboratorio de tus mejores ideas." },
  { title: "Estímulos Supranormales", text: "El biólogo Niko Tinbergen descubrió que los animales prefieren versiones exageradas de estímulos naturales. Las redes sociales son exactamente eso para tu cerebro: versiones supranormales de la conexión social, la novedad y la validación. Son más brillantes, más rápidas y más intensas que cualquier experiencia real — y tu cerebro primitivo no evolucionó para resistirlas." },
  { title: "La Amígdala Secuestrada", text: "Tu amígdala — el centro de alerta emocional del cerebro — responde a las notificaciones y contenido emocionalmente cargado como si fueran amenazas o recompensas reales. Activa la respuesta de lucha-o-huida, inundándote de adrenalina y cortisol. No estás eligiendo entrar: tu sistema límbico está reaccionando a un estímulo diseñado para provocar exactamente esa respuesta." },
  { title: "Mielinización y Automatismo", text: "Cada vez que repites un comportamiento, tu cerebro envuelve esas conexiones neuronales en mielina — una capa que acelera la transmisión. Con suficiente repetición, el comportamiento se vuelve automático: ni siquiera necesitas pensarlo. Por eso abres estas páginas 'sin darte cuenta'. La buena noticia: la misma mielinización ocurre cuando practicas resistir." },
  { title: "Economía Temporal del Cerebro", text: "Tu cerebro tiene un sesgo de descuento hiperbólico: sobrevalora las recompensas inmediatas y subvalora las futuras. Es por eso que '5 minutos' de scroll se convierte en una hora. Los ingenieros de estas plataformas explotan este sesgo con scroll infinito y autoplay. Esta espera obliga a tu cerebro a recalcular el costo real." },
  { title: "El Efecto Coolidge", text: "Tu cerebro está programado para buscar novedad — cada nuevo post, imagen o video activa una descarga fresca de dopamina que la repetición no produciría. Las plataformas explotan esto con feeds infinitos de contenido nuevo. No es que el contenido sea bueno, es que es NUEVO, y tu cerebro confunde novedad con valor." },
  { title: "Serotonina vs Dopamina", text: "La dopamina te hace BUSCAR; la serotonina te hace estar SATISFECHO. El consumo compulsivo dispara dopamina a costa de serotonina. El resultado: más energía para buscar, menos capacidad de estar en paz. La meditación, el ejercicio y las conexiones sociales reales aumentan serotonina. Este momento de pausa es tu oportunidad de elegir satisfacción sobre búsqueda." },
  { title: "La Habénula Lateral: Tu Centro Anti-Recompensa", text: "Mientras el núcleo accumbens te hace 'querer', la habénula lateral (LHb) actúa como interruptor de apagado para la dopamina. Cuando predice un resultado negativo — como el vacío post-consumo — envía señales inhibitorias masivas al Área Tegmental Ventral (VTA). Esa caída súbita de dopamina tónica es lo que percibes como bajón y tristeza. Tu cerebro está simulando el estado de disforia que viene después." },
  { title: "La Ínsula Anterior: Aversión Visceral", text: "La ínsula anterior es la corteza encargada de la interocepción — percibir el estado interno de tu cuerpo. Es la sede de la sensación de asco y aversión. Cuando algo te parece 'horrible' o 'tétrico', es la ínsula procesando esa etiqueta. Has construido una asociación neuronal entre disciplina y bienestar: tu ínsula detecta el posible retroceso y genera rechazo visceral, como ante algo físicamente tóxico." },
  { title: "Corteza Cingulada Anterior: El Precio de Ceder", text: "Tu Corteza Cingulada Anterior (ACC) detecta conflictos entre objetivos a largo plazo y acciones inmediatas. También procesa el componente emocional del dolor — perder progreso se procesa en los mismos circuitos que el dolor físico. Cada día de resistencia es inversión cognitiva: la ACC calcula el costo de oportunidad. Ceder no es solo un contador en cero, es invalidar la reestructuración sináptica que lograste." },
  { title: "Disonancia Cognitiva: Orden vs Caos", text: "El orden, la estética funcional y la claridad de tus hitos biológicos activan redes de recompensa y control ejecutivo. El impulso de ceder actúa como un elemento de disonancia cognitiva extrema dentro de esa armonía interna. Representa el caos, la hipofrontalidad y el retorno del DeltaFosB. Ese rechazo que sentís es el choque entre tu Corteza Prefrontal — que disfruta del progreso — y el miedo a que el sistema límbico vuelva a tomar el control." },
  { title: "Sublimación: De Consumidor a Creador", text: "Cuando restringís un canal de recompensa hiperestimulado, tu cerebro busca desesperadamente fuentes alternativas de dopamina de alta calidad. El peeking compulsivo era pura vía de búsqueda — 'querer sin gustar'. Ahora esa misma energía se redirige hacia la creación: código, diseño, ideas. Estás experimentando sublimación neuroquímica — la transformación de un impulso compulsivo en producción creativa de alto nivel." },
  { title: "Red Neuronal por Defecto (DMN) Liberada", text: "El consumo compulsivo es 'ruido' que impide que tu Red por Defecto se active productivamente. Al introducir fricción, permitiste que la DMN pase de rumiación adictiva a ideación creativa. Las ideas que tenés ahora — proyectos, diseños, extensiones — nacen de la interacción entre tu DMN (imaginación) y tu Red de Control Ejecutivo (implementación). Tu cerebro finalmente tiene espacio para que las redes de asociación conecten tus habilidades con tus necesidades." },
  { title: "Dopamina de Logro vs Dopamina Fásica", text: "El peeking genera picos efímeros de dopamina fásica — recompensa variable tipo máquina tragamonedas. En cambio, ver tu código funcionar o tu proyecto avanzar genera dopamina tónica y un estado de flujo (flow state). Tu Corteza Cingulada dorsal monitorea el progreso hacia metas difíciles, y eso es inherentemente gratificante. Estás reentrenando tu circuito: el esfuerzo cognitivo produce alivio más estable y 'real' que el alivio momentáneo del estímulo." },
  { title: "Plasticidad Dirigida: Tu Cerebro se Reconstruye", text: "Lo que estás experimentando se llama Plasticidad Dirigida. Cada día que resistís, tu dlPFC (corteza prefrontal dorsolateral) recupera recursos que estaban capturados por el sistema mesolímbico. Las 'ventanas de lucidez' se vuelven más largas. Tu working memory mejora. Tu capacidad de planificación compleja regresa. No es coincidencia que empieces proyectos ambiciosos: tu cerebro tiene ancho de banda cognitivo libre por primera vez en mucho tiempo." },
  { title: "Eficacia Percibida: Recuperar la Agencia", text: "Haber empezado proyectos por idea propia — 100% tuya — indica que tu agencia está regresando de su secuestro amigdalino. Tu cerebro está redescubriendo que el esfuerzo cognitivo produce un alivio mucho más estable que el peeking. Eso se llama 'Eficacia Percibida': la experiencia de ser el autor de tus actos y ver resultados tangibles. No solo sos inteligente — estás recuperando la soberanía sobre tu hardware prefrontal." },
  {
    title: "Sesgo de Negatividad: El Rugido Falso",
    text: "Tu cerebro está evolutivamente programado para priorizar amenazas sobre recompensas. Reddit explota esto inundando tu feed con quejas, desesperanza y conflicto social. Estas interacciones activan tu amígdala, haciéndote creer que estás 'alerta' ante un peligro real, cuando en realidad solo estás consumiendo un superestímulo de miseria diseñado para retener tu atención mediante el estrés. No es información, es un secuestro de tu sistema de supervivencia."
  }
];

// ---- Frases motivacionales ----
const frases = [
  "Tus receptores D2 están sordos. Deja de gritarles dopamina barata.",
  "DeltaFosB detectado. No eres tú quien quiere entrar, es tu adicción.",
  "Hipofrontalidad detectada: El acelerador está a fondo, pero no tienes frenos.",
  "¿Placer artificial o vida real? Tu cerebro está buscando el atajo.",
  "Downregulation en curso. Estás matando tu capacidad de sentir alegría.",
  "Modo automático detectado. ¡Despierta tu corteza prefrontal!",
  "Estás hackeando tu sistema de recompensa. ¿Vale la pena el crash?",
  "Tu amígdala te secuestró. Respira. Tu corteza prefrontal puede retomar el control.",
  "Cada vez que resistes, tu cerebro se recablea. Este momento es neuroplasticidad en acción.",
  "El wanting no es liking. La urgencia que sientes no predice satisfacción real.",
  "90 segundos. Eso es lo que dura la urgencia biológica. Ya casi pasó.",
  "Tu Default Mode Network necesita espacio. Dale a tu creatividad una oportunidad.",
  "Estímulo supranormal detectado. Tu cerebro primitivo no evolucionó para esto.",
  "La mielina trabaja en ambas direcciones. ¿Qué hábito quieres fortalecer hoy?"
];

// ---- Emociones negativas para Implementation Intentions ----
const emocionesSugeridas = [
  "vacío", "culpa", "ansiedad", "arrepentimiento", "frustración",
  "vergüenza", "agotamiento mental", "desconexión", "niebla mental"
];

// ---- Info del sitio actual ----
const currentSite = window.location.hostname.replace('www.', '');

// ---- Emoji por sitio ----
function getSiteEmoji(site) {
  const map = {
    'instagram.com': '📸', 'facebook.com': '👤', 'tiktok.com': '🎵',
    'reddit.com': '🤖', 'deviantart.com': '🎨', 'gumroad.com': '🛒',
    'twitter.com': '🐦', 'x.com': '𝕏', 'youtube.com': '📺',
  };
  return map[site] || '🌐';
}

// ---- Storage Helpers ----
function storageGet(keys) { return new Promise(r => chrome.storage.local.get(keys, r)); }
function storageSet(data) { return new Promise(r => chrome.storage.local.set(data, r)); }

// ---- Estadísticas por sitio ----
async function getSiteStats() {
  const { visitLog = [] } = await storageGet(['visitLog']);
  const siteLog = visitLog.filter(e => e.site === currentSite);
  const wins = siteLog.filter(e => e.action === 'win').length;
  const losses = siteLog.filter(e => e.action === 'loss').length;
  const total = wins + losses;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
  return { wins, losses, total, winRate, log: siteLog };
}

// ---- FEATURE 1: Fricción Adaptativa ----
function calcAdaptiveTimer(winRate, total) {
  // Sin datos → 120s por defecto
  if (total < 3) return 120;
  // Win rate bajo → más fricción (hasta 300s)
  // Win rate alto → menos fricción (hasta 60s)
  if (winRate < 30) return 300;
  if (winRate < 50) return 180;
  if (winRate < 70) return 120;
  if (winRate < 85) return 90;
  return 60;
}

function getTimerLabel(seconds) {
  if (seconds >= 300) return 'MÁXIMA FRICCIÓN';
  if (seconds >= 180) return 'FRICCIÓN ALTA';
  if (seconds >= 120) return 'FRICCIÓN MEDIA';
  if (seconds >= 90) return 'FRICCIÓN MODERADA';
  return 'FRICCIÓN BAJA';
}

// ---- Comentarios previos del sitio ----
async function getSiteComments() {
  const { comments = [] } = await storageGet(['comments']);
  return comments.filter(c => c.site === currentSite).slice(-3);
}

// ---- Registrar visita ----
async function logVisit(action, comment = '', intention = '') {
  const res = await storageGet(['visitLog', 'wins', 'losses']);
  const log = res.visitLog || [];
  const now = new Date();
  log.push({
    site: currentSite,
    timestamp: Date.now(),
    hour: now.getHours(),
    day: now.getDay(),
    dateStr: now.toLocaleDateString('es-AR'),
    action,
    comment,
    intention
  });
  await storageSet({
    visitLog: log,
    wins: ((res.wins || 0) + (action === 'win' ? 1 : 0)),
    losses: ((res.losses || 0) + (action === 'loss' ? 1 : 0))
  });
}

// ---- Guardar comentario ----
async function saveComment(text) {
  const { comments = [] } = await storageGet(['comments']);
  comments.push({
    id: Date.now(), text, site: currentSite,
    createdAt: Date.now(), dateStr: new Date().toLocaleString('es-AR')
  });
  await storageSet({ comments });
}

// ---- Fetch IA ----
async function fetchAIParagraph(apiKey) {
  try {
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'Eres un neurocientífico especializado en adicciones digitales. Genera un párrafo psicoeducativo breve (3-4 oraciones) en español explicando un proceso neurológico relacionado con la adicción a redes sociales/contenido digital. Sé específico, usa terminología científica real, y hazlo impactante pero educativo. Solo un párrafo fluido, sin listas.' },
          { role: 'user', content: `El usuario está intentando acceder a ${currentSite}. Genera un párrafo psicoeducativo único sobre los procesos adictivos que están temporalmente secuestrando su consciencia y motivación.` }
        ],
        max_tokens: 300, temperature: 0.9
      })
    });
    const data = await resp.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (e) { return null; }
}

// ---- Partículas ----
function createParticles(container) {
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'reboot-particle';
    p.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*5}s;animation-duration:${3+Math.random()*4}s;width:${2+Math.random()*4}px;height:${2+Math.random()*4}px;`;
    container.appendChild(p);
  }
}

// ---- Escape HTML ----
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ============================================================
// FEATURE 3: Post-Timer DOM Interventions
// ============================================================
function applyGrayscale() {
  const style = document.createElement('style');
  style.id = 'reboot-grayscale';
  style.textContent = `
    html { filter: grayscale(100%) !important; transition: filter 1s ease; }
    #reboot-scroll-banner { filter: none !important; }
  `;
  document.documentElement.appendChild(style);
}

function injectScrollLimiter() {
  let scrollCount = 0;
  const SCROLL_LIMIT = 12;
  let throttle = false;

  window.addEventListener('scroll', () => {
    if (throttle) return;
    throttle = true;
    setTimeout(() => { throttle = false; }, 300);

    scrollCount++;
    if (scrollCount >= SCROLL_LIMIT && !document.getElementById('reboot-scroll-overlay')) {
      showScrollReflection();
    }
  });
}

function showScrollReflection() {
  const overlay = document.createElement('div');
  overlay.id = 'reboot-scroll-overlay';
  overlay.innerHTML = `
    <style>
      #reboot-scroll-overlay {
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(10, 15, 30, 0.95); z-index: 2147483647;
        display: flex; align-items: center; justify-content: center;
        font-family: 'Inter', -apple-system, sans-serif;
        animation: rebootFadeIn 0.4s ease;
      }
      @keyframes rebootFadeIn { from { opacity: 0; } to { opacity: 1; } }
      .scroll-card {
        background: rgba(30,41,59,0.85); backdrop-filter: blur(20px);
        border-radius: 20px; border: 1px solid rgba(239,68,68,0.2);
        padding: 36px; max-width: 480px; width: 90%; text-align: center;
      }
      .scroll-card h3 { color: #ef4444; font-size: 1.3rem; margin-bottom: 12px; }
      .scroll-card p { color: #cbd5e1; font-size: 0.95rem; line-height: 1.7; margin-bottom: 20px; }
      .scroll-btns { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
      .scroll-btn { padding: 12px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; border: none; font-size: 0.9rem; font-family: inherit; transition: all 0.2s; }
      .scroll-btn-leave { background: linear-gradient(135deg, #10b981, #059669); color: white; }
      .scroll-btn-stay { background: rgba(71,85,105,0.5); color: #94a3b8; }
    </style>
    <div class="scroll-card">
      <h3>⏸️ Checkpoint de Consciencia</h3>
      <p>Llevas un rato scrolleando. El sistema de recompensa variable te tiene atrapado — cada scroll es otro tiro de la máquina tragamonedas.<br><br>¿Esto es realmente lo que querías estar haciendo?</p>
      <div class="scroll-btns">
        <button class="scroll-btn scroll-btn-leave" id="scroll-leave">Salir ahora</button>
        <button class="scroll-btn scroll-btn-stay" id="scroll-stay">Seguir (30s más)</button>
      </div>
    </div>
  `;
  document.documentElement.appendChild(overlay);

  overlay.querySelector('#scroll-leave').onclick = () => {
    window.location.href = chrome.runtime.getURL('dashboard.html');
  };

  overlay.querySelector('#scroll-stay').onclick = () => {
    overlay.remove();
    // Reset, pero con límite más bajo la próxima vez
    setTimeout(() => {
      if (!document.getElementById('reboot-scroll-overlay')) {
        showScrollReflection();
      }
    }, 30000);
  };
}

// ============================================================
// OVERLAY PRINCIPAL
// ============================================================
async function showOverlay() {
  const stats = await getSiteStats();
  const prevComments = await getSiteComments();
  const fraseAleatoria = frases[Math.floor(Math.random() * frases.length)];
  const psycho = psychoEd[Math.floor(Math.random() * psychoEd.length)];

  // ---- FEATURE 1: Timer adaptativo basado en win rate ----
  const totalTime = calcAdaptiveTimer(stats.winRate, stats.total);
  const frictionLabel = getTimerLabel(totalTime);

  // IA
  let aiParagraph = null;
  let bgStyle = '';
  try {
    const { settings = {} } = await storageGet(['settings']);
    if (settings.aiApiKey) aiParagraph = await fetchAIParagraph(settings.aiApiKey);
    if (settings.backgroundImage) bgStyle = `background-image: url('${settings.backgroundImage}'); background-size: cover; background-position: center;`;
  } catch (e) {}

  const siteEmoji = getSiteEmoji(currentSite);
  const emocionRandom = emocionesSugeridas[Math.floor(Math.random() * emocionesSugeridas.length)];

  const commentsHTML = prevComments.length > 0 ? `
    <div class="reboot-prev-comments">
      <div class="prev-comments-title">💬 Tu yo del pasado te dejó esto:</div>
      ${prevComments.map(c => `
        <div class="prev-comment-item">
          <span class="prev-comment-text">"${escapeHTML(c.text)}"</span>
          <span class="prev-comment-date">${c.dateStr}</span>
        </div>
      `).join('')}
    </div>
  ` : '';

  const statsHTML = stats.total > 0 ? `
    <div class="reboot-site-stats">
      <div class="reboot-mini-stat">
        <span class="mini-stat-number green">${stats.wins}</span>
        <span class="mini-stat-label">Victorias</span>
      </div>
      <div class="reboot-mini-stat">
        <span class="mini-stat-number red">${stats.losses}</span>
        <span class="mini-stat-label">Derrotas</span>
      </div>
      <div class="reboot-mini-stat">
        <span class="mini-stat-number ${stats.winRate >= 50 ? 'green' : 'red'}">${stats.winRate}%</span>
        <span class="mini-stat-label">Win Rate</span>
      </div>
    </div>
  ` : '';

  // ---- FEATURE 1: Friction badge ----
  const frictionBadgeColor = totalTime >= 180 ? '#ef4444' : totalTime >= 120 ? '#f59e0b' : '#10b981';
  const frictionHTML = `
    <div class="reboot-friction-badge" style="
      background: ${frictionBadgeColor}15;
      border: 1px solid ${frictionBadgeColor}30;
      color: ${frictionBadgeColor};
      padding: 6px 16px; border-radius: 10px; font-size: 0.75rem;
      font-weight: 700; text-align: center; margin-bottom: 20px;
      letter-spacing: 1px; text-transform: uppercase;
    ">⚡ ${frictionLabel} — ${totalTime}s (Win Rate: ${stats.winRate}%)</div>
  `;

  const overlay = document.createElement('div');
  overlay.id = 'reboot-friction-overlay';
  if (bgStyle) overlay.style.cssText = bgStyle;

  overlay.innerHTML = `
    <div class="reboot-bg-particles" id="reboot-particles"></div>
    <div class="reboot-main-container">
      <div class="reboot-card-v2">

        <div class="reboot-header">
          <div class="reboot-icon">${siteEmoji}</div>
          <div class="reboot-site-badge">${currentSite}</div>
        </div>

        <h2 class="reboot-alert-text">${fraseAleatoria}</h2>

        ${frictionHTML}

        <div class="reboot-psycho-card">
          <div class="reboot-psycho-title">🧠 ${aiParagraph ? 'Análisis IA en tiempo real' : psycho.title}</div>
          <div class="reboot-psycho-text">${aiParagraph || psycho.text}</div>
        </div>

        <div class="reboot-timer-section">
          <div class="reboot-timer-ring">
            <svg viewBox="0 0 120 120">
              <circle class="reboot-ring-bg" cx="60" cy="60" r="54" />
              <circle class="reboot-ring-progress" id="reboot-ring" cx="60" cy="60" r="54"
                stroke-dasharray="339.292" stroke-dashoffset="0" />
            </svg>
            <div class="reboot-timer-text">
              <span id="reboot-timer">${totalTime}</span>
              <span class="reboot-timer-label">seg</span>
            </div>
          </div>
          <p class="reboot-timer-desc">Tu corteza prefrontal necesita este tiempo para retomar el control.</p>
        </div>

        ${statsHTML}
        ${commentsHTML}

        <!-- FEATURE 2: Implementation Intentions -->
        <div class="reboot-intention-section" style="
          margin-bottom: 20px; padding: 18px;
          background: rgba(139,92,246,0.06);
          border: 1px solid rgba(139,92,246,0.15);
          border-radius: 14px;
        ">
          <div style="font-size:0.8rem;font-weight:700;color:#a78bfa;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">
            🎯 Intención Si/Entonces
          </div>
          <div style="color:#cbd5e1;font-size:0.9rem;margin-bottom:10px;line-height:1.6;">
            Completá la frase para activar tu corteza prefrontal:
          </div>
          <div style="color:#94a3b8;font-size:0.92rem;line-height:1.5;">
            <span style="color:#818cf8;font-weight:600;">"Si entro a ${currentSite},</span>
            <span style="color:#94a3b8;">entonces en 10 minutos me sentiré</span>
            <input type="text" id="reboot-intention-input"
              placeholder="${emocionRandom}..."
              style="
                background:rgba(0,0,0,0.3); border:1px solid rgba(139,92,246,0.2);
                border-radius:8px; padding:6px 12px; color:#c4b5fd; font-size:0.92rem;
                font-family:inherit; outline:none; width:160px; font-weight:600;
                transition: border-color 0.3s; box-sizing:border-box;
              " maxlength="50" />
            <span style="color:#818cf8;font-weight:600;">"</span>
          </div>
        </div>

        <div class="reboot-comment-section">
          <input type="text" id="reboot-comment-input"
            placeholder="✍️ Nota libre para tu yo futuro..."
            class="reboot-comment-input" maxlength="200" />
        </div>

        <div class="reboot-buttons-v2">
          <button id="reboot-cancel" class="reboot-btn reboot-btn-win">
            <span class="btn-icon">🛡️</span>
            <span class="btn-text">Proteger mi cerebro</span>
          </button>
          <button id="reboot-proceed" class="reboot-btn reboot-btn-lose" disabled>
            <span class="btn-icon">⚠️</span>
            <span class="btn-text">Entrar (<span id="reboot-btn-timer">${totalTime}</span>s)</span>
          </button>
        </div>

        <div id="reboot-reminder" class="reboot-reminder-v2" style="display:none;"></div>

      </div>
    </div>
  `;

  document.documentElement.appendChild(overlay);
  createParticles(overlay.querySelector('#reboot-particles'));

  // ---- Timer ----
  const timerEl = overlay.querySelector('#reboot-timer');
  const btnTimerEl = overlay.querySelector('#reboot-btn-timer');
  const ringEl = overlay.querySelector('#reboot-ring');
  const proceedBtn = overlay.querySelector('#reboot-proceed');
  const cancelBtn = overlay.querySelector('#reboot-cancel');
  const reminderEl = overlay.querySelector('#reboot-reminder');
  const commentInput = overlay.querySelector('#reboot-comment-input');
  const intentionInput = overlay.querySelector('#reboot-intention-input');

  let timeLeft = totalTime;
  const circumference = 2 * Math.PI * 54;

  const interval = setInterval(() => {
    timeLeft--;
    if (timerEl) timerEl.innerText = timeLeft;
    if (btnTimerEl) btnTimerEl.innerText = timeLeft;
    const progress = (totalTime - timeLeft) / totalTime;
    if (ringEl) ringEl.style.strokeDashoffset = circumference * (1 - progress);

    if (timeLeft <= 0) {
      clearInterval(interval);
      if (proceedBtn) {
        proceedBtn.disabled = false;
        const btnText = proceedBtn.querySelector('.btn-text');
        if (btnText) btnText.innerHTML = 'Entrar de todos modos';
      }
    }
  }, 1000);

  // ---- Victoria ----
  cancelBtn.onclick = async () => {
    const comment = commentInput?.value?.trim() || '';
    const intention = intentionInput?.value?.trim() || '';
    if (comment) await saveComment(comment);
    if (intention) await saveComment(`[Intención] Si entro a ${currentSite}, en 10 min me sentiré ${intention}`);
    await logVisit('win', comment, intention);
    overlay.querySelector('.reboot-card-v2').classList.add('reboot-victory');
    setTimeout(() => {
      window.location.href = chrome.runtime.getURL('dashboard.html');
    }, 600);
  };

  // ---- Derrota + FEATURE 3: DOM Interventions ----
  proceedBtn.onclick = async () => {
    if (reminderEl) {
      reminderEl.innerHTML = `
        <div class="reminder-icon">⚠️</div>
        <div class="reminder-text">Cediste al impulso. Activando modo grayscale y scroll limiter para reducir el valor del superestímulo.</div>
      `;
      reminderEl.style.display = 'flex';
    }
    const comment = commentInput?.value?.trim() || '';
    const intention = intentionInput?.value?.trim() || '';
    if (comment) await saveComment(comment);
    if (intention) await saveComment(`[Intención] Si entro a ${currentSite}, en 10 min me sentiré ${intention}`);
    await logVisit('loss', comment, intention);

    setTimeout(() => {
      overlay.remove();
      // FEATURE 3: Apply post-entry interventions
      applyGrayscale();
      injectScrollLimiter();
    }, 3500);
  };
}

// ---- Iniciar ----
showOverlay();
