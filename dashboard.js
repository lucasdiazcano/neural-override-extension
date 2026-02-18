// ============================================================
// REBOOT DASHBOARD v2.0
// ============================================================

// ---- Storage Helpers ----
function storageGet(keys) {
  return new Promise(r => chrome.storage.local.get(keys, r));
}
function storageSet(data) {
  return new Promise(r => chrome.storage.local.set(data, r));
}

// ---- Site Emoji Map ----
function getSiteEmoji(site) {
  const map = {
    'instagram.com': '📸', 'facebook.com': '👤', 'tiktok.com': '🎵',
    'reddit.com': '🤖', 'deviantart.com': '🎨', 'gumroad.com': '🛒',
    'twitter.com': '🐦', 'x.com': '𝕏', 'youtube.com': '📺',
  };
  return map[site] || '🌐';
}

// ---- Navigation ----
function initNav() {
  const buttons = document.querySelectorAll('.dash-nav-btn');
  const sections = document.querySelectorAll('.dash-section');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`sec-${btn.dataset.section}`).classList.add('active');
    });
  });
}

// ---- Toast ----
function showToast(msg) {
  const toast = document.getElementById('save-toast');
  toast.textContent = `✓ ${msg || 'Guardado correctamente'}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---- Compute Stats ----
function computeStats(visitLog) {
  const wins = visitLog.filter(e => e.action === 'win').length;
  const losses = visitLog.filter(e => e.action === 'loss').length;
  const total = wins + losses;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

  // Current streak (of wins/losses in a row)
  let streak = 0;
  let streakType = null;
  for (let i = visitLog.length - 1; i >= 0; i--) {
    if (streakType === null) {
      streakType = visitLog[i].action;
      streak = 1;
    } else if (visitLog[i].action === streakType) {
      streak++;
    } else {
      break;
    }
  }

  // Per-site breakdown
  const sites = {};
  visitLog.forEach(e => {
    if (!sites[e.site]) sites[e.site] = { wins: 0, losses: 0, total: 0 };
    sites[e.site][e.action === 'win' ? 'wins' : 'losses']++;
    sites[e.site].total++;
  });

  // Hourly distribution
  const hourly = new Array(24).fill(0);
  visitLog.forEach(e => {
    if (typeof e.hour === 'number') hourly[e.hour]++;
  });

  return { wins, losses, total, winRate, streak, streakType, sites, hourly };
}

// ---- Render Overview ----
// storedWins/storedLosses = valores directos de chrome.storage (legacy)
function renderOverview(stats, storedWins, storedLosses) {
  // Usar el mayor entre lo guardado en storage y lo calculado del visitLog
  // Esto resuelve el caso de datos legacy que no tenían visitLog
  const wins = Math.max(stats.wins, storedWins);
  const losses = Math.max(stats.losses, storedLosses);
  const total = wins + losses;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

  document.getElementById('d-wins').textContent = wins;
  document.getElementById('d-losses').textContent = losses;
  document.getElementById('d-winrate').textContent = `${winRate}%`;

  // Racha personal (días de disciplina) — misma que la sección Racha
  const streakEl = document.getElementById('d-streak');
  if (streakStartDate) {
    const days = daysBetween(streakStartDate, new Date());
    streakEl.textContent = Math.max(days, 0);
    streakEl.className = 'overview-number green';
  } else {
    streakEl.textContent = '—';
    streakEl.className = 'overview-number amber';
  }
}

// ---- Render Site Breakdown ----
function renderSiteBreakdown(sites) {
  const container = document.getElementById('site-breakdown-list');
  const sorted = Object.entries(sites).sort((a, b) => b[1].total - a[1].total);

  if (sorted.length === 0) {
    container.innerHTML = '<div style="color:#4b5563;text-align:center;padding:20px;">No hay datos de sitios aún — empezarán a aparecer cuando interactúes con el overlay.</div>';
    return;
  }

  container.innerHTML = sorted.map(([site, s]) => {
    const winPct = (s.wins / s.total) * 100;
    const lossPct = (s.losses / s.total) * 100;
    return `
      <div class="site-row">
        <span class="site-emoji">${getSiteEmoji(site)}</span>
        <span class="site-name">${site}</span>
        <div class="site-bar-container">
          <div class="site-bar-win" style="width: ${winPct}%">${s.wins > 0 ? s.wins : ''}</div>
          <div class="site-bar-loss" style="width: ${lossPct}%">${s.losses > 0 ? s.losses : ''}</div>
        </div>
        <span class="site-count">${s.total} total</span>
      </div>
    `;
  }).join('');
}

// ---- Render Heatmap ----
function renderHeatmap(hourly) {
  const grid = document.getElementById('heatmap-grid');
  const labels = document.getElementById('heatmap-labels');
  const maxCount = Math.max(...hourly, 1);

  grid.innerHTML = '';
  labels.innerHTML = '';

  for (let h = 0; h < 24; h++) {
    const count = hourly[h];
    let intensity = 0;
    if (count > 0) {
      const ratio = count / maxCount;
      if (ratio <= 0.2) intensity = 1;
      else if (ratio <= 0.4) intensity = 2;
      else if (ratio <= 0.6) intensity = 3;
      else if (ratio <= 0.8) intensity = 4;
      else intensity = 5;
    }

    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    cell.dataset.intensity = intensity;
    cell.textContent = count || '';
    cell.title = `${h}:00 — ${count} intento${count !== 1 ? 's' : ''}`;
    grid.appendChild(cell);

    const label = document.createElement('div');
    label.className = 'heatmap-label';
    label.textContent = `${h}h`;
    labels.appendChild(label);
  }
}

// ---- Render Mural ----
function renderMural(comments) {
  const container = document.getElementById('mural-grid');

  if (!comments || comments.length === 0) {
    container.innerHTML = '<div class="mural-empty">No hay reflexiones aún. Deja un comentario la próxima vez que aparezca el overlay.</div>';
    return;
  }

  const sorted = [...comments].reverse();

  container.innerHTML = sorted.map(c => `
    <div class="mural-card">
      <div class="mural-text">"${escapeHTML(c.text)}"</div>
      <div class="mural-meta">
        <span class="mural-site">${getSiteEmoji(c.site)} ${c.site}</span>
        <span class="mural-date">${c.dateStr}</span>
      </div>
    </div>
  `).join('');
}

// ---- Render Activity Log ----
function renderActivity(visitLog) {
  const container = document.getElementById('activity-list');

  if (!visitLog || visitLog.length === 0) {
    container.innerHTML = '<div style="color:#4b5563;text-align:center;padding:20px;">No hay actividad registrada aún — aparecerá después de interactuar con el overlay.</div>';
    return;
  }

  const recent = [...visitLog].reverse().slice(0, 50);

  container.innerHTML = recent.map(e => {
    const date = new Date(e.timestamp);
    const timeStr = date.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    return `
      <div class="activity-item">
        <span class="activity-badge ${e.action}">${e.action === 'win' ? 'Victoria' : 'Derrota'}</span>
        <span class="activity-site">${getSiteEmoji(e.site)} ${e.site}</span>
        ${e.comment ? `<span class="activity-comment">"${escapeHTML(e.comment)}"</span>` : ''}
        <span class="activity-time">${timeStr}</span>
      </div>
    `;
  }).join('');
}

// ============================================================
// RECOVERY MAP (Mapa de Recuperación)
// ============================================================

const MILESTONES = [
  {
    day: 0,
    title: 'Inicio',
    icon: '🚀',
    desc: 'Decisión tomada',
    bio: 'Tu corteza prefrontal tomó una decisión consciente. Este es el acto de agencia más importante: elegir recalibrar tu sistema de recompensa. Todo empieza aquí.'
  },
  {
    day: 5,
    title: 'Glutamato Estabilizado',
    icon: '🧪',
    desc: 'Reducción de la niebla mental aguda',
    bio: 'El pico de glutamato que causaba ansiedad y niebla mental está bajando. Tu cerebro empieza a encontrar un nuevo equilibrio químico. La claridad mental mejora notablemente.'
  },
  {
    day: 10,
    title: 'Valle del Estrés Superado',
    icon: '⛰️',
    desc: 'CRH y dinorfinas bajando',
    bio: 'Los niveles de CRH (Hormona Liberadora de Corticotropina) y dinorfinas pasan su punto máximo. El estado de "déficit de recompensa" comienza a aliviarse. La hipofrontalidad aguda cede. Tu PFC recupera algo de control.'
  },
  {
    day: 21,
    title: 'Upregulación D2',
    icon: '🧬',
    desc: 'Placer en lo cotidiano regresa',
    bio: 'Los receptores de dopamina D2 aumentan su densidad en la membrana postsináptica. Tu cerebro vuelve a "sacar" receptores a la superficie para captar la dopamina tónica disponible. Una comida, una línea de código que funciona, una conversación — empiezan a registrar placer real.'
  },
  {
    day: 30,
    title: 'Sensibilidad Restaurada',
    icon: '✨',
    desc: 'Receptores D2 funcionales',
    bio: 'La upregulación D2 está consolidada. La dopamina tónica (la del bienestar basal) funciona correctamente. Sin embargo, ΔFosB sigue presente en tus neuronas espinosas medianas — un solo episodio de peeking sigue siendo un reset farmacológico total.'
  },
  {
    day: 60,
    title: 'ΔFosB en Degradación',
    icon: '🔬',
    desc: 'La urgencia compulsiva desaparece',
    bio: 'La vida media del ΔFosB se cumple a las ~8 semanas. Los niveles bajan drásticamente. La expresión genética en el núcleo accumbens cambia. Las dendritas de las neuronas espinosas medianas se simplifican — se desmantelan las "autopistas neuronales" hacia el estímulo adictivo. La necesidad (wanting) disminuye drásticamente.'
  },
  {
    day: 90,
    title: 'Recalibración Completa',
    icon: '🏆',
    desc: 'PFC-Estriado normalizado — Gold Standard',
    bio: 'Homeostasis del glutamato restaurada. Comunicación top-down desde la corteza prefrontal hacia el sistema mesolímbico normalizada. Control inhibitorio recuperado. El sistema de anti-recompensa (CRH/Dinorfinas) desactivado por falta de uso. Ya no sos pasajero de tus impulsos — sos el conductor.'
  }
];

const PHASES = [
  { name: 'Fase 1: Valle del Estrés', range: [0, 10], css: 'phase-1',
    msg: 'El malestar es máximo y el beneficio es casi nulo. Tu cerebro está en "déficit de recompensa". Los niveles de CRH y dinorfinas están en su punto más alto. Tu capacidad de introspección es tu única herramienta — la conexión PFC-Estriado es débil pero se está reconstruyendo con cada hora que resistís.' },
  { name: 'Fase 2: Upregulación D2', range: [11, 30], css: 'phase-2',
    msg: 'Estás en la ventana de upregulación. Tus receptores D2 están aumentando su densidad. Empezás a sentir placer en estímulos de baja intensidad. Pero el ΔFosB sigue presente — el riesgo de recaída por un solo click sigue siendo del 100%. Cada día aquí es recableado neuronal real.' },
  { name: 'Fase 3: Degradación de ΔFosB', range: [31, 90], css: 'phase-3',
    msg: 'Entraste en territorio crítico. El ΔFosB — la proteína que remodela tus sinapsis hacia la adicción — está siendo degradada activamente. Su vida media se cumple alrededor de las 8 semanas. Cada día que pasás aquí simplifica las ramificaciones dendríticas del circuito adictivo. El alivio se convierte en el estado por defecto.' },
  { name: 'Fase 4: Recalibración Completa', range: [91, Infinity], css: 'phase-4',
    msg: 'Gold Standard alcanzado. La homeostasis del glutamato está restaurada. La comunicación top-down PFC → Sistema Mesolímbico es funcional. El sistema de anti-recompensa se desactivó. Ahora el trabajo es mantener: neuroplasticidad trabaja en ambas direcciones, siempre.' }
];

function getCurrentPhase(days) {
  for (const phase of PHASES) {
    if (days >= phase.range[0] && days <= phase.range[1]) return phase;
  }
  return PHASES[PHASES.length - 1];
}

function getCurrentMilestoneIndex(days) {
  let idx = 0;
  for (let i = 0; i < MILESTONES.length; i++) {
    if (days >= MILESTONES[i].day) idx = i;
  }
  return idx;
}

function getNextMilestone(days) {
  for (const m of MILESTONES) {
    if (m.day > days) return m;
  }
  return null;
}

function launchConfetti() {
  const container = document.createElement('div');
  container.className = 'recovery-celebration';
  document.body.appendChild(container);

  const colors = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  for (let i = 0; i < 80; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'recovery-confetti';
    confetti.style.cssText = `
      left: ${Math.random() * 100}%;
      top: -10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${4 + Math.random() * 8}px;
      height: ${4 + Math.random() * 8}px;
      animation-duration: ${2 + Math.random() * 3}s;
      animation-delay: ${Math.random() * 1.5}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    container.appendChild(confetti);
  }

  setTimeout(() => container.remove(), 6000);
}

// ---- Recovery Phase Notes (per-milestone reflections) ----
let recoveryNotes = {};

async function loadRecoveryNotes() {
  const { recoveryNotes: stored = {} } = await storageGet(['recoveryNotes']);
  recoveryNotes = stored;
}

async function saveRecoveryNote(milestoneDay, text) {
  const { recoveryNotes: current = {} } = await storageGet(['recoveryNotes']);
  if (!current[milestoneDay]) current[milestoneDay] = [];
  current[milestoneDay].push({
    id: Date.now(),
    text,
    createdAt: Date.now(),
    dateStr: new Date().toLocaleString('es-AR')
  });
  await storageSet({ recoveryNotes: current });
  recoveryNotes = current;
}

async function deleteRecoveryNote(milestoneDay, noteId) {
  const { recoveryNotes: current = {} } = await storageGet(['recoveryNotes']);
  if (current[milestoneDay]) {
    current[milestoneDay] = current[milestoneDay].filter(n => n.id !== noteId);
  }
  await storageSet({ recoveryNotes: current });
  recoveryNotes = current;
}

function renderRecoveryPath(days) {
  const pathContainer = document.getElementById('recovery-path');
  const fillEl = document.getElementById('recovery-path-fill');

  // Remove old nodes (keep the line elements)
  pathContainer.querySelectorAll('.recovery-node').forEach(n => n.remove());

  const currentIdx = getCurrentMilestoneIndex(days);

  MILESTONES.forEach((m, i) => {
    const isReached = days >= m.day;
    const isCurrent = (i === currentIdx) && days < (MILESTONES[i + 1]?.day || Infinity);
    const isLast = i === MILESTONES.length - 1;
    const isCompleted = isReached && !isCurrent;

    let dotClass = 'locked';
    let cardClass = 'locked';
    if (isCurrent) { dotClass = 'current'; cardClass = 'current'; }
    else if (isReached) { dotClass = 'reached'; cardClass = 'reached'; }

    // Phase notes for this milestone
    const notes = recoveryNotes[m.day] || [];
    const notesHTML = (isReached || isCurrent) ? `
      <div class="recovery-notes-section" data-milestone="${m.day}">
        ${notes.length > 0 ? `
          <div class="recovery-notes-label">📝 Mis reflexiones y logros:</div>
          <div class="recovery-notes-list">
            ${notes.map(n => `
              <div class="recovery-note-item">
                <span class="recovery-note-text">${escapeHTML(n.text)}</span>
                <span class="recovery-note-meta">
                  <span class="recovery-note-date">${n.dateStr}</span>
                  <button class="recovery-note-del" data-milestone="${m.day}" data-noteid="${n.id}" title="Eliminar">&times;</button>
                </span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        <div class="recovery-note-input-row">
          <input type="text" class="recovery-note-input" data-milestone="${m.day}"
            placeholder="¿Qué aprendiste? ¿Qué lograste en esta fase?" maxlength="300" />
          <button class="recovery-note-save" data-milestone="${m.day}">+</button>
        </div>
      </div>
    ` : '';

    const node = document.createElement('div');
    node.className = 'recovery-node';
    node.innerHTML = `
      <div class="recovery-node-dot ${dotClass}">${m.icon}</div>
      <div class="recovery-node-card ${cardClass}">
        <div class="recovery-node-header">
          <span class="recovery-node-title">${m.title}</span>
          <span class="recovery-node-day">${m.day === 0 ? 'Día 0' : `Día ${m.day}`}</span>
        </div>
        <div class="recovery-node-desc">${m.desc}</div>
        ${cardClass !== 'locked' ? `<div class="recovery-node-bio">${m.bio}</div>` : ''}
        ${isCompleted && !isLast ? '<div class="recovery-node-check">✓ Completado</div>' : ''}
        ${isCurrent && !isLast ? `<div class="recovery-node-check" style="color:#a5b4fc;">▶ En progreso — día ${days}</div>` : ''}
        ${isReached && isLast ? '<div class="recovery-node-check">🏆 GOLD STANDARD ALCANZADO</div>' : ''}
        ${notesHTML}
      </div>
    `;
    pathContainer.appendChild(node);
  });

  // Attach event listeners for note saving
  pathContainer.querySelectorAll('.recovery-note-save').forEach(btn => {
    btn.addEventListener('click', async () => {
      const ms = parseInt(btn.dataset.milestone);
      const input = pathContainer.querySelector(`.recovery-note-input[data-milestone="${ms}"]`);
      const text = input?.value?.trim();
      if (!text) return;
      await saveRecoveryNote(ms, text);
      input.value = '';
      renderRecoveryPath(days);
      showToast('Reflexión guardada');
    });
  });

  // Enter key to save
  pathContainer.querySelectorAll('.recovery-note-input').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const ms = input.dataset.milestone;
        pathContainer.querySelector(`.recovery-note-save[data-milestone="${ms}"]`)?.click();
      }
    });
  });

  // Delete note handlers
  pathContainer.querySelectorAll('.recovery-note-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      const ms = parseInt(btn.dataset.milestone);
      const noteId = parseInt(btn.dataset.noteid);
      await deleteRecoveryNote(ms, noteId);
      renderRecoveryPath(days);
      showToast('Nota eliminada');
    });
  });

  // Calculate fill height (percentage through the path based on milestones)
  const totalNodes = MILESTONES.length;
  let fillPercent = 0;
  if (days >= 90) {
    fillPercent = 100;
  } else {
    // Find position between milestones
    for (let i = 0; i < MILESTONES.length - 1; i++) {
      if (days >= MILESTONES[i].day && days < MILESTONES[i + 1].day) {
        const segStart = i / (totalNodes - 1);
        const segEnd = (i + 1) / (totalNodes - 1);
        const segProgress = (days - MILESTONES[i].day) / (MILESTONES[i + 1].day - MILESTONES[i].day);
        fillPercent = (segStart + segProgress * (segEnd - segStart)) * 100;
        break;
      }
    }
  }

  requestAnimationFrame(() => {
    fillEl.style.height = `${fillPercent}%`;
  });
}

function renderRecoveryHero(days) {
  const dayEl = document.getElementById('recovery-day');
  const phaseNameEl = document.getElementById('recovery-phase-name');
  const phaseSubEl = document.getElementById('recovery-phase-sub');
  const ringEl = document.getElementById('recovery-ring');

  const capped = Math.min(days, 90);
  dayEl.textContent = Math.max(days, 0);

  // Ring progress
  const circumference = 2 * Math.PI * 108; // ~678.584
  const progress = capped / 90;
  requestAnimationFrame(() => {
    ringEl.style.strokeDashoffset = circumference * (1 - progress);
  });

  // Phase
  const phase = getCurrentPhase(days);
  phaseNameEl.textContent = phase.name;
  phaseNameEl.className = `recovery-phase-name ${phase.css}`;

  const pct = Math.min(Math.round((capped / 90) * 100), 100);
  phaseSubEl.textContent = `${pct}% del camino a la recalibración completa`;
}

function renderRecoveryCurrent(days) {
  const card = document.getElementById('recovery-current');
  const iconEl = document.getElementById('recovery-current-icon');
  const bioEl = document.getElementById('recovery-current-bio');
  const nextEl = document.getElementById('recovery-current-next');

  const phase = getCurrentPhase(days);
  const nextMilestone = getNextMilestone(days);

  card.className = `recovery-current ${phase.css}`;
  bioEl.textContent = phase.msg;

  // Current milestone icon
  const currentMilestone = MILESTONES[getCurrentMilestoneIndex(days)];
  iconEl.textContent = currentMilestone.icon;

  if (nextMilestone) {
    const daysLeft = nextMilestone.day - days;
    nextEl.textContent = `⏱ Siguiente hito: ${nextMilestone.title} — en ${daysLeft} día${daysLeft !== 1 ? 's' : ''}`;
  } else {
    nextEl.textContent = '🏆 Todos los hitos biológicos alcanzados';
  }
}

async function initRecovery() {
  const { settings = {} } = await storageGet(['settings']);
  const nodateEl = document.getElementById('recovery-nodate');
  const mainEl = document.getElementById('recovery-main');

  if (!settings.streakStartDate) {
    nodateEl.style.display = 'block';
    mainEl.style.display = 'none';

    document.getElementById('recovery-go-streak').addEventListener('click', () => {
      // Navigate to streak tab
      document.querySelectorAll('.dash-nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
      document.querySelector('[data-section="streak"]').classList.add('active');
      document.getElementById('sec-streak').classList.add('active');
    });
    return;
  }

  nodateEl.style.display = 'none';
  mainEl.style.display = 'block';

  const start = new Date(settings.streakStartDate);
  const today = new Date();
  const days = daysBetween(start, today);

  await loadRecoveryNotes();
  renderRecoveryHero(days);
  renderRecoveryCurrent(days);
  renderRecoveryPath(days);

  // Check if a new milestone was just reached (celebration!)
  const { lastCelebratedMilestone = -1 } = await storageGet(['lastCelebratedMilestone']);
  const currentIdx = getCurrentMilestoneIndex(days);
  if (currentIdx > lastCelebratedMilestone && days > 0) {
    await storageSet({ lastCelebratedMilestone: currentIdx });
    if (currentIdx > 0) {
      setTimeout(launchConfetti, 500);
    }
  }
}

// ============================================================
// STREAK (Racha de Días)
// ============================================================

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

let streakViewYear = null;
let streakViewMonth = null;
let streakStartDate = null;

function daysBetween(d1, d2) {
  const oneDay = 24 * 60 * 60 * 1000;
  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
  return Math.floor((utc2 - utc1) / oneDay);
}

function isSameDay(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
}

function renderStreakHero() {
  const today = new Date();
  const daysEl = document.getElementById('streak-days');
  const sinceEl = document.getElementById('streak-since');

  if (!streakStartDate) {
    daysEl.textContent = '—';
    sinceEl.textContent = 'Configurá tu fecha de inicio abajo';
    return;
  }

  const days = daysBetween(streakStartDate, today);
  daysEl.textContent = Math.max(days, 0);

  const startStr = streakStartDate.toLocaleDateString('es-AR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
  sinceEl.textContent = `Desde el ${startStr}`;
}

function renderStreakCalendar() {
  const grid = document.getElementById('streak-cal-grid');
  const titleEl = document.getElementById('streak-cal-title');
  const today = new Date();

  titleEl.textContent = `${MONTH_NAMES[streakViewMonth]} ${streakViewYear}`;

  // Primer día del mes (0=dom, 1=lun, ..., 6=sáb)
  const firstDay = new Date(streakViewYear, streakViewMonth, 1).getDay();
  // Convertir a lunes=0 ... domingo=6
  const startOffset = (firstDay + 6) % 7;

  // Cantidad de días en el mes
  const daysInMonth = new Date(streakViewYear, streakViewMonth + 1, 0).getDate();

  grid.innerHTML = '';

  // Celdas vacías antes del día 1
  for (let i = 0; i < startOffset; i++) {
    const cell = document.createElement('div');
    cell.className = 'streak-cal-cell empty';
    grid.appendChild(cell);
  }

  // Días del mes
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('div');
    const cellDate = new Date(streakViewYear, streakViewMonth, d);
    cell.textContent = d;

    let classes = ['streak-cal-cell'];

    const isToday = isSameDay(cellDate, today);
    const isFuture = cellDate > today && !isToday;

    if (streakStartDate) {
      const isStart = isSameDay(cellDate, streakStartDate);
      const isInStreak = cellDate >= streakStartDate && cellDate <= today;

      if (isToday && isInStreak) {
        classes.push('today');
      } else if (isStart) {
        classes.push('streak-start');
      } else if (isInStreak) {
        classes.push('streak-day');
      } else if (isFuture) {
        classes.push('future');
      } else {
        classes.push('before-streak');
      }
    } else {
      if (isToday) {
        classes.push('today');
      } else if (isFuture) {
        classes.push('future');
      }
    }

    cell.className = classes.join(' ');
    grid.appendChild(cell);
  }
}

async function initStreak() {
  const { settings = {} } = await storageGet(['settings']);
  const today = new Date();

  // Cargar fecha de inicio guardada, o null
  if (settings.streakStartDate) {
    streakStartDate = new Date(settings.streakStartDate);
  }

  // Iniciar vista en el mes actual
  streakViewYear = today.getFullYear();
  streakViewMonth = today.getMonth();

  renderStreakHero();
  renderStreakCalendar();

  // Sincronizar el date input
  const dateInput = document.getElementById('streak-start-date');
  if (streakStartDate) {
    // Formato YYYY-MM-DD para el input date
    const y = streakStartDate.getFullYear();
    const m = String(streakStartDate.getMonth() + 1).padStart(2, '0');
    const d = String(streakStartDate.getDate()).padStart(2, '0');
    dateInput.value = `${y}-${m}-${d}`;
  }

  // Cambiar fecha de inicio manualmente
  dateInput.addEventListener('change', async () => {
    if (dateInput.value) {
      const parts = dateInput.value.split('-');
      streakStartDate = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      const updated = { ...(await storageGet(['settings'])).settings, streakStartDate: streakStartDate.toISOString() };
      await storageSet({ settings: updated });
      renderStreakHero();
      renderStreakCalendar();
      showToast('Fecha de inicio guardada');
    }
  });

  // Reiniciar racha (desde hoy)
  document.getElementById('streak-reset').addEventListener('click', async () => {
    if (confirm('¿Reiniciar la racha desde hoy?')) {
      streakStartDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const updated = { ...(await storageGet(['settings'])).settings, streakStartDate: streakStartDate.toISOString() };
      await storageSet({ settings: updated });
      const y = streakStartDate.getFullYear();
      const m = String(streakStartDate.getMonth() + 1).padStart(2, '0');
      const dd = String(streakStartDate.getDate()).padStart(2, '0');
      dateInput.value = `${y}-${m}-${dd}`;
      renderStreakHero();
      renderStreakCalendar();
      showToast('Racha reiniciada');
    }
  });

  // Navegación del calendario (mes anterior / siguiente)
  document.getElementById('streak-prev-month').addEventListener('click', () => {
    streakViewMonth--;
    if (streakViewMonth < 0) { streakViewMonth = 11; streakViewYear--; }
    renderStreakCalendar();
  });

  document.getElementById('streak-next-month').addEventListener('click', () => {
    streakViewMonth++;
    if (streakViewMonth > 11) { streakViewMonth = 0; streakViewYear++; }
    renderStreakCalendar();
  });
}

// ============================================================
// SETTINGS
// ============================================================
async function initSettings() {
  const { settings = {} } = await storageGet(['settings']);
  const apiKeyInput = document.getElementById('set-api-key');
  const bgImageInput = document.getElementById('set-bg-image');
  const bgFileInput = document.getElementById('set-bg-file');
  const githubInput = document.getElementById('set-github-user');

  if (settings.aiApiKey) apiKeyInput.value = settings.aiApiKey;
  if (settings.githubUser) githubInput.value = settings.githubUser;
  if (settings.backgroundImage && !settings.backgroundImage.startsWith('data:')) {
    bgImageInput.value = settings.backgroundImage;
  }

  document.getElementById('save-settings').addEventListener('click', async () => {
    // Re-leer settings por si la racha u otra cosa los modificó
    const current = (await storageGet(['settings'])).settings || {};
    const newSettings = {
      ...current,
      githubUser: githubInput.value.trim(),
      aiApiKey: apiKeyInput.value.trim(),
      backgroundImage: bgImageInput.value.trim() || current.backgroundImage || ''
    };
    await storageSet({ settings: newSettings });
    showToast('Ajustes guardados');
  });

  bgFileInput.addEventListener('change', () => {
    const file = bgFileInput.files && bgFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target.result;
      const current = (await storageGet(['settings'])).settings || {};
      const updatedSettings = { ...current, backgroundImage: dataUrl };
      await storageSet({ settings: updatedSettings });
      bgImageInput.value = '';
      showToast('Imagen de fondo guardada');
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('reset-all').addEventListener('click', async () => {
    if (confirm('¿Seguro que quieres borrar TODOS los datos? Esto no se puede deshacer.')) {
      await new Promise(r => chrome.storage.local.clear(r));
      showToast('Datos reseteados');
      setTimeout(() => location.reload(), 1000);
    }
  });
}

// ============================================================
// GITHUB INTEGRATION (Commitment Contracts)
// ============================================================
async function initGitHub() {
  const { settings = {} } = await storageGet(['settings']);
  if (!settings.githubUser) return;

  const section = document.getElementById('github-section');
  section.style.display = 'block';

  try {
    // Fetch recent events from GitHub public API (no auth needed)
    const resp = await fetch(`https://api.github.com/users/${settings.githubUser}/events?per_page=100`);
    if (!resp.ok) throw new Error('GitHub API error');
    const events = await resp.json();

    // Filter push events (commits)
    const pushEvents = events.filter(e => e.type === 'PushEvent');
    const commits = [];
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    pushEvents.forEach(ev => {
      (ev.payload?.commits || []).forEach(c => {
        const date = new Date(ev.created_at);
        if (date.getTime() > thirtyDaysAgo) {
          commits.push({
            message: c.message?.split('\n')[0] || 'No message',
            date,
            repo: ev.repo?.name || ''
          });
        }
      });
    });

    // Streak days
    const streakDays = streakStartDate ? daysBetween(streakStartDate, new Date()) : 0;
    document.getElementById('gh-streak-days').textContent = Math.max(streakDays, 0);
    document.getElementById('gh-commits-count').textContent = commits.length;

    // Simple correlation: if commits and streak both exist, show a positive indicator
    const correlEl = document.getElementById('gh-correlation');
    if (commits.length > 0 && streakDays > 3) {
      const avgCommitsPerDay = commits.length / 30;
      if (avgCommitsPerDay >= 1) { correlEl.textContent = '🔥'; correlEl.style.color = '#10b981'; }
      else if (avgCommitsPerDay >= 0.3) { correlEl.textContent = '📈'; correlEl.style.color = '#f59e0b'; }
      else { correlEl.textContent = '📊'; correlEl.style.color = '#64748b'; }
    }

    // Render commits list
    const listEl = document.getElementById('gh-commits-list');
    if (commits.length === 0) {
      listEl.innerHTML = '<div class="github-empty">No hay commits en los últimos 30 días.</div>';
      return;
    }

    listEl.innerHTML = commits.slice(0, 20).map(c => {
      const dateStr = c.date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
      const timeStr = c.date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="github-commit">
          <div class="github-commit-dot"></div>
          <span class="github-commit-msg" title="${escapeHTML(c.message)}">${escapeHTML(c.message)}</span>
          <span class="github-commit-date">${dateStr} ${timeStr}</span>
        </div>
      `;
    }).join('');

  } catch (e) {
    const listEl = document.getElementById('gh-commits-list');
    listEl.innerHTML = `<div class="github-empty">No se pudo cargar GitHub. Verificá tu username en Ajustes.</div>`;
  }
}

// ---- Escape HTML ----
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ============================================================
// PROJECTS / PROYECTOS
// ============================================================

const STATUS_LABELS = { idea: '💡 Idea', wip: '🔨 WIP', paused: '⏸️ Pausado', done: '✅ Terminado' };
let projects = [];

async function loadProjects() {
  const { projects: stored = [] } = await storageGet(['projects']);
  projects = stored;
}

async function saveProjects() {
  await storageSet({ projects });
}

function renderProjects() {
  const container = document.getElementById('projects-list');
  if (projects.length === 0) {
    container.innerHTML = '<div class="proj-empty">No tenés proyectos todavía.<br>Creá uno arriba — el primer paso hacia la sublimación creativa.</div>';
    return;
  }

  // Sort: wip first, then idea, then paused, then done
  const order = { wip: 0, idea: 1, paused: 2, done: 3 };
  const sorted = [...projects].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));

  container.innerHTML = sorted.map(proj => {
    const tasks = proj.tasks || [];
    const doneTasks = tasks.filter(t => t.done).length;
    const totalTasks = tasks.length;
    const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const tasksHTML = tasks.map((t, idx) => `
      <div class="proj-task" data-projid="${proj.id}" data-taskidx="${idx}">
        <div class="proj-task-check ${t.done ? 'done' : ''}" data-projid="${proj.id}" data-taskidx="${idx}">${t.done ? '✓' : ''}</div>
        <span class="proj-task-text ${t.done ? 'done' : ''}">${escapeHTML(t.text)}</span>
        <button class="proj-task-del" data-projid="${proj.id}" data-taskidx="${idx}">&times;</button>
      </div>
    `).join('');

    const notes = proj.notes || [];
    const notesHTML = notes.map((n, idx) => `
      <div class="proj-note-item">
        <span style="flex:1;">${escapeHTML(n.text)}</span>
        <span class="proj-note-date">${n.dateStr || ''}</span>
        <button class="proj-note-del" data-projid="${proj.id}" data-noteidx="${idx}">&times;</button>
      </div>
    `).join('');

    const created = new Date(proj.createdAt);
    const createdStr = created.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

    return `
      <div class="proj-card" data-projid="${proj.id}">
        <div class="proj-card-header">
          <span class="proj-card-name">${escapeHTML(proj.name)}</span>
          <span class="proj-card-status proj-status-${proj.status}">${STATUS_LABELS[proj.status] || proj.status}</span>
        </div>
        ${proj.desc ? `<div class="proj-card-desc">${escapeHTML(proj.desc)}</div>` : ''}
        <div class="proj-card-meta">
          <span>Creado: ${createdStr}</span>
          ${totalTasks > 0 ? `<span>Tareas: ${doneTasks}/${totalTasks} (${pct}%)</span>` : ''}
        </div>

        <!-- Progress bar -->
        ${totalTasks > 0 ? `
          <div class="proj-progress-bar"><div class="proj-progress-fill" style="width:${pct}%"></div></div>
        ` : ''}

        <!-- Tasks -->
        <div class="proj-tasks-header">
          <span class="proj-tasks-title">📋 Tareas / Pasos</span>
        </div>
        <div class="proj-tasks-list">${tasksHTML || '<div style="color:#374151;font-size:0.8rem;padding:6px 0;">Sin tareas todavía</div>'}</div>
        <div class="proj-task-add-row">
          <input type="text" class="proj-task-input" data-projid="${proj.id}" placeholder="Nueva tarea..." maxlength="200" />
          <button class="proj-task-add-btn" data-projid="${proj.id}">Agregar</button>
        </div>

        <!-- Notes -->
        <div class="proj-notes-section">
          <div class="proj-notes-title">📝 Notas / Ideas</div>
          <div class="proj-notes-list">${notesHTML || '<div style="color:#374151;font-size:0.8rem;padding:6px 0;">Sin notas</div>'}</div>
          <div class="proj-note-add-row">
            <input type="text" class="proj-task-input" data-projid="${proj.id}" data-type="note" placeholder="Anotá una idea, plan o reflexión..." maxlength="500" />
            <button class="proj-task-add-btn proj-note-add-btn" data-projid="${proj.id}">Agregar</button>
          </div>
        </div>

        <!-- Change status + delete -->
        <div class="proj-card-actions">
          <select class="proj-select proj-status-select" data-projid="${proj.id}">
            ${Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${k === proj.status ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
          <button class="proj-card-del" data-projid="${proj.id}">eliminar proyecto</button>
        </div>
      </div>
    `;
  }).join('');

  attachProjectListeners();
}

function findProject(id) {
  return projects.find(p => p.id === id);
}

function attachProjectListeners() {
  // Toggle task done
  document.querySelectorAll('.proj-task-check').forEach(el => {
    el.addEventListener('click', async () => {
      const proj = findProject(parseInt(el.dataset.projid));
      if (!proj) return;
      const idx = parseInt(el.dataset.taskidx);
      if (proj.tasks[idx]) {
        proj.tasks[idx].done = !proj.tasks[idx].done;
        await saveProjects();
        renderProjects();
      }
    });
  });

  // Delete task
  document.querySelectorAll('.proj-task-del').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const proj = findProject(parseInt(btn.dataset.projid));
      if (!proj) return;
      proj.tasks.splice(parseInt(btn.dataset.taskidx), 1);
      await saveProjects();
      renderProjects();
    });
  });

  // Add task
  document.querySelectorAll('.proj-task-add-btn:not(.proj-note-add-btn)').forEach(btn => {
    btn.addEventListener('click', async () => {
      const projId = parseInt(btn.dataset.projid);
      const input = document.querySelector(`.proj-task-input[data-projid="${projId}"]:not([data-type])`);
      const text = input?.value?.trim();
      if (!text) return;
      const proj = findProject(projId);
      if (!proj) return;
      if (!proj.tasks) proj.tasks = [];
      proj.tasks.push({ text, done: false, createdAt: Date.now() });
      await saveProjects();
      input.value = '';
      renderProjects();
    });
  });

  // Add note
  document.querySelectorAll('.proj-note-add-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const projId = parseInt(btn.dataset.projid);
      const input = document.querySelector(`.proj-task-input[data-projid="${projId}"][data-type="note"]`);
      const text = input?.value?.trim();
      if (!text) return;
      const proj = findProject(projId);
      if (!proj) return;
      if (!proj.notes) proj.notes = [];
      proj.notes.push({ text, dateStr: new Date().toLocaleString('es-AR'), createdAt: Date.now() });
      await saveProjects();
      input.value = '';
      renderProjects();
      showToast('Nota guardada');
    });
  });

  // Delete note
  document.querySelectorAll('.proj-note-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      const proj = findProject(parseInt(btn.dataset.projid));
      if (!proj) return;
      proj.notes.splice(parseInt(btn.dataset.noteidx), 1);
      await saveProjects();
      renderProjects();
    });
  });

  // Change status
  document.querySelectorAll('.proj-status-select').forEach(sel => {
    sel.addEventListener('change', async () => {
      const proj = findProject(parseInt(sel.dataset.projid));
      if (!proj) return;
      proj.status = sel.value;
      await saveProjects();
      renderProjects();
      showToast('Estado actualizado');
    });
  });

  // Delete project
  document.querySelectorAll('.proj-card-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('¿Eliminar este proyecto y todas sus tareas/notas?')) return;
      const projId = parseInt(btn.dataset.projid);
      projects = projects.filter(p => p.id !== projId);
      await saveProjects();
      renderProjects();
      showToast('Proyecto eliminado');
    });
  });

  // Enter key for task inputs
  document.querySelectorAll('.proj-task-input:not([data-type])').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const projId = input.dataset.projid;
        document.querySelector(`.proj-task-add-btn[data-projid="${projId}"]:not(.proj-note-add-btn)`)?.click();
      }
    });
  });

  // Enter key for note inputs
  document.querySelectorAll('.proj-task-input[data-type="note"]').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const projId = input.dataset.projid;
        document.querySelector(`.proj-note-add-btn[data-projid="${projId}"]`)?.click();
      }
    });
  });
}

async function initProjects() {
  await loadProjects();
  renderProjects();

  document.getElementById('proj-add-btn').addEventListener('click', async () => {
    const nameInput = document.getElementById('proj-new-name');
    const descInput = document.getElementById('proj-new-desc');
    const statusSelect = document.getElementById('proj-new-status');

    const name = nameInput.value.trim();
    if (!name) { nameInput.focus(); return; }

    projects.push({
      id: Date.now(),
      name,
      desc: descInput.value.trim(),
      status: statusSelect.value,
      tasks: [],
      notes: [],
      createdAt: Date.now()
    });

    await saveProjects();
    nameInput.value = '';
    descInput.value = '';
    renderProjects();
    showToast('Proyecto creado');
  });
}

// ============================================================
// JOURNAL / DIARIO
// ============================================================

const TAG_LABELS = {
  reflexiones: 'Reflexiones',
  ideas: 'Ideas nuevas',
  planes: 'Planes',
  problemas: 'Problemas',
  atencion: 'Atención',
  mindfulness: 'Mindfulness',
  conciencia: 'Conciencia',
  programacion: 'Programación',
  neurociencias: 'Neurociencias',
  relaciones: 'Relaciones',
  psicologia: 'Psicología',
};

let journalEntries = [];
let journalFilter = 'all';
let journalSearchQuery = '';

function renderJournal() {
  const container = document.getElementById('journal-entries');
  const countEl = document.getElementById('journal-count');

  let filtered = [...journalEntries];

  // Filtrar por categoría
  if (journalFilter !== 'all') {
    filtered = filtered.filter(e => e.tags && e.tags.includes(journalFilter));
  }

  // Filtrar por búsqueda
  if (journalSearchQuery) {
    const q = journalSearchQuery.toLowerCase();
    filtered = filtered.filter(e =>
      (e.title && e.title.toLowerCase().includes(q)) ||
      (e.body && e.body.toLowerCase().includes(q)) ||
      (e.tags && e.tags.some(t => TAG_LABELS[t]?.toLowerCase().includes(q)))
    );
  }

  // Más nuevas primero
  filtered.sort((a, b) => b.createdAt - a.createdAt);

  countEl.textContent = `${filtered.length} entrada${filtered.length !== 1 ? 's' : ''}${journalFilter !== 'all' ? ` en ${TAG_LABELS[journalFilter] || journalFilter}` : ''}${journalSearchQuery ? ` — buscando "${journalSearchQuery}"` : ''}`;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="journal-empty">
        ${journalEntries.length === 0
          ? 'Tu diario está vacío.<br>Capturá esos pensamientos brillantes antes de que se escapen.'
          : 'No hay entradas que coincidan con el filtro.'}
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(entry => {
    const date = new Date(entry.createdAt);
    const dateStr = date.toLocaleDateString('es-AR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    const timeStr = date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    const tagsHTML = (entry.tags || []).map(t =>
      `<span class="journal-entry-tag tag-${t}">${TAG_LABELS[t] || t}</span>`
    ).join('');

    return `
      <div class="journal-entry" data-id="${entry.id}">
        <button class="journal-entry-delete" data-id="${entry.id}" title="Eliminar">&times;</button>
        <div class="journal-entry-header">
          <div class="journal-entry-title">${escapeHTML(entry.title || 'Sin título')}</div>
          <div class="journal-entry-date">${dateStr}<br>${timeStr}</div>
        </div>
        <div class="journal-entry-body">${escapeHTML(entry.body || '')}</div>
        ${tagsHTML ? `<div class="journal-entry-tags">${tagsHTML}</div>` : ''}
      </div>
    `;
  }).join('');

  // Delete handlers
  container.querySelectorAll('.journal-entry-delete').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.id);
      if (confirm('¿Eliminar esta entrada del diario?')) {
        journalEntries = journalEntries.filter(entry => entry.id !== id);
        await storageSet({ journal: journalEntries });
        renderJournal();
        showToast('Entrada eliminada');
      }
    });
  });
}

async function initJournal() {
  const { journal = [] } = await storageGet(['journal']);
  journalEntries = journal;

  // Tag selection in composer
  const tagButtons = document.querySelectorAll('.journal-tag-btn');
  const selectedTags = new Set();

  tagButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
        btn.classList.remove('selected');
      } else {
        selectedTags.add(tag);
        btn.classList.add('selected');
      }
    });
  });

  // Save entry
  document.getElementById('journal-save').addEventListener('click', async () => {
    const titleInput = document.getElementById('journal-title');
    const bodyInput = document.getElementById('journal-body');
    const title = titleInput.value.trim();
    const body = bodyInput.value.trim();

    if (!title && !body) {
      showToast('Escribí algo antes de guardar');
      return;
    }

    const entry = {
      id: Date.now(),
      title: title || '',
      body: body || '',
      tags: [...selectedTags],
      createdAt: Date.now()
    };

    journalEntries.push(entry);
    await storageSet({ journal: journalEntries });

    // Limpiar composer
    titleInput.value = '';
    bodyInput.value = '';
    selectedTags.clear();
    tagButtons.forEach(b => b.classList.remove('selected'));

    renderJournal();
    showToast('Entrada guardada');
  });

  // Filters
  const filterButtons = document.querySelectorAll('.journal-filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      journalFilter = btn.dataset.filter;
      renderJournal();
    });
  });

  // Search
  const searchInput = document.getElementById('journal-search');
  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      journalSearchQuery = searchInput.value.trim();
      renderJournal();
    }, 250);
  });

  renderJournal();
}

// ---- Show Victory Banner ----
function checkVictory() {
  const banner = document.getElementById('victory-banner');
  if (banner) {
    banner.style.display = 'block';
    setTimeout(() => { banner.style.opacity = '0.6'; }, 5000);
  }
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  checkVictory();
  await initSettings();
  await initStreak();
  await initRecovery();
  await initJournal();
  await initProjects();

  const data = await storageGet(['visitLog', 'comments', 'wins', 'losses']);
  const visitLog = data.visitLog || [];
  const comments = data.comments || [];
  const storedWins = data.wins || 0;
  const storedLosses = data.losses || 0;

  const stats = computeStats(visitLog);

  renderOverview(stats, storedWins, storedLosses);
  renderSiteBreakdown(stats.sites);
  renderHeatmap(stats.hourly);
  renderMural(comments);
  renderActivity(visitLog);

  // GitHub integration (non-blocking)
  initGitHub().catch(() => {});
});
