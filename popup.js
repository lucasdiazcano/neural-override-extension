// ============================================================
// REBOOT POPUP v2.0
// ============================================================

function getSiteEmoji(site) {
  const map = {
    'instagram.com': '📸', 'facebook.com': '👤', 'tiktok.com': '🎵',
    'reddit.com': '🤖', 'deviantart.com': '🎨', 'gumroad.com': '🛒',
    'twitter.com': '🐦', 'x.com': '𝕏', 'youtube.com': '📺',
  };
  return map[site] || '🌐';
}

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['wins', 'losses', 'visitLog'], (res) => {
    const wins = res.wins || 0;
    const losses = res.losses || 0;
    const total = wins + losses;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    const visitLog = res.visitLog || [];

    // Stats
    document.getElementById('p-wins').textContent = wins;
    document.getElementById('p-losses').textContent = losses;
    document.getElementById('p-winrate').textContent = `${winRate}%`;
    document.getElementById('p-winrate-bar').style.width = `${winRate}%`;

    // Today's stats
    const today = new Date().toLocaleDateString('es-AR');
    const todayLog = visitLog.filter(e => e.dateStr === today);
    const todayWins = todayLog.filter(e => e.action === 'win').length;
    const todayLosses = todayLog.filter(e => e.action === 'loss').length;
    document.getElementById('today-badge').textContent =
      `📅 Hoy: ${todayWins} victorias, ${todayLosses} derrotas`;

    // Top site
    if (visitLog.length > 0) {
      const siteCounts = {};
      visitLog.forEach(e => {
        siteCounts[e.site] = (siteCounts[e.site] || 0) + 1;
      });
      const topSite = Object.entries(siteCounts).sort((a, b) => b[1] - a[1])[0];
      if (topSite) {
        document.getElementById('top-site').style.display = 'flex';
        document.getElementById('top-emoji').textContent = getSiteEmoji(topSite[0]);
        document.getElementById('top-name').textContent = topSite[0];
        document.getElementById('top-count').textContent = topSite[1];
      }
    }
  });

  // Open dashboard
  document.getElementById('open-dashboard').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
  });

  // Reset
  document.getElementById('reset-stats').addEventListener('click', () => {
    if (confirm('¿Resetear todas las estadísticas?')) {
      chrome.storage.local.clear(() => {
        document.getElementById('p-wins').textContent = '0';
        document.getElementById('p-losses').textContent = '0';
        document.getElementById('p-winrate').textContent = '0%';
        document.getElementById('p-winrate-bar').style.width = '0%';
        document.getElementById('top-site').style.display = 'none';
        document.getElementById('today-badge').textContent = '📅 Hoy: 0 victorias, 0 derrotas';
      });
    }
  });
});
