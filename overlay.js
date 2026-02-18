// overlay.js
export function showOverlay(onCancel, onProceed) {
  const fraseAleatoria = frases[Math.floor(Math.random() * frases.length)];

    const overlay = document.createElement('div');
    overlay.id = 'reboot-friction-overlay';
    overlay.innerHTML = `
      <div class="reboot-card">
        <h2>${fraseAleatoria}</h2>
        <h1>¿Es dopamina barata?</h1>
        <p>Espera <span id="reboot-timer">120</span> segundos para reflexionar.</p>
        <div class="reboot-buttons">
          <button id="reboot-cancel">No, quiero ser productivo</button>
          <button id="reboot-proceed" disabled>Entrar (solo si es necesario)</button>
        </div>
        <div id="reboot-reminder" style="display:none;margin-top:1rem;color:#fbbf24;font-weight:bold;"></div>
      </div>
    `;
    document.documentElement.appendChild(overlay);

    let timeLeft = 120;
    const timerEl = overlay.querySelector('#reboot-timer');
    const proceedBtn = overlay.querySelector('#reboot-proceed');
    const cancelBtn = overlay.querySelector('#reboot-cancel');
    const reminderEl = overlay.querySelector('#reboot-reminder');

    // Contador
    const interval = setInterval(() => {
      timeLeft--;
      timerEl.innerText = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(interval);
        proceedBtn.disabled = false;
        proceedBtn.innerText = "Entrar";
      }
    }, 1000);

    cancelBtn.onclick = () => {
      onCancel();
    };

    proceedBtn.onclick = () => {
      reminderEl.innerText = "Recuerda: Querías evitar esto para cuidar tu productividad y bienestar. ¿Realmente lo necesitas?";
      reminderEl.style.display = 'block';
      setTimeout(() => {
        onProceed();
        overlay.remove();
      }, 3500); // Espera 3.5 segundos mostrando el recordatorio
    };
}

showOverlay();