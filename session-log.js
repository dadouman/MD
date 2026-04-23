const STORAGE_KEY = 'rdlh-sessions';

function getSessions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveSession(entry) {
  const sessions = getSessions();
  sessions.unshift({ id: Date.now(), ...entry });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 200)));
  renderHistory();
}

function deleteSession(id) {
  const sessions = getSessions().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  renderHistory();
}

// ─── Rendu ───────────────────────────────────────────────────

const FATIGUE_LABELS = { low: 'Fatigue faible', medium: 'Fatigue moy.', high: 'Fatigue élevée' };
const LEGS_LABELS    = { fresh: 'Jambes fraîches', normal: 'Jambes normales', heavy: 'Jambes lourdes' };
const TERRAIN_LABELS = { road: 'Route', mixed: 'Mixte / vent', indoor: 'Home trainer' };
const FOCUS_LABELS   = { endurance: 'Endurance', tempo: 'Tempo', recovery: 'Récupération', strength: 'Force / vélocité' };

function renderStars(rating) {
  return [1, 2, 3, 4, 5]
    .map(i => `<span class="star${i <= rating ? ' filled' : ''}">★</span>`)
    .join('');
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function renderHistory() {
  const container = document.querySelector('#session-history');
  if (!container) return;

  const sessions = getSessions();
  const statsBar  = document.querySelector('#history-stats');

  if (sessions.length === 0) {
    if (statsBar) statsBar.innerHTML = '';
    container.innerHTML = '<p class="empty-state">Aucune séance enregistrée pour l\'instant.</p>';
    return;
  }

  if (statsBar) {
    const avgRating   = (sessions.reduce((s, e) => s + (e.rating || 0), 0) / sessions.length).toFixed(1);
    const avgDuration = Math.round(sessions.reduce((s, e) => s + (Number(e.duration) || 0), 0) / sessions.length);
    const rpeEntries  = sessions.filter(e => e.rpe_felt != null);
    const avgRpe      = rpeEntries.length
      ? (rpeEntries.reduce((s, e) => s + Number(e.rpe_felt), 0) / rpeEntries.length).toFixed(1)
      : '—';

    statsBar.innerHTML = `
      <span>${sessions.length} séance${sessions.length > 1 ? 's' : ''}</span>
      <span>Note moy. ${avgRating}/5</span>
      <span>Durée moy. ${avgDuration} min</span>
      <span>RPE moy. ${avgRpe}</span>
    `;
  }

  container.innerHTML = sessions.map(s => `
    <div class="log-card">
      <div class="log-header">
        <div class="log-title-block">
          <strong class="log-title">${s.type}</strong>
          <span class="log-date">${formatDate(s.date)} · ${s.day} · ${s.duration} min</span>
        </div>
        <div class="log-rating-display">${renderStars(s.rating)}</div>
      </div>
      <div class="log-tags">
        ${s.focus    ? `<span class="tag">${FOCUS_LABELS[s.focus]      || s.focus}</span>`   : ''}
        ${s.fatigue  ? `<span class="tag">${FATIGUE_LABELS[s.fatigue]  || s.fatigue}</span>` : ''}
        ${s.legs     ? `<span class="tag">${LEGS_LABELS[s.legs]        || s.legs}</span>`    : ''}
        ${s.terrain  ? `<span class="tag">${TERRAIN_LABELS[s.terrain]  || s.terrain}</span>` : ''}
        ${s.rpe_felt != null ? `<span class="tag tag-rpe">RPE ${s.rpe_felt}/10</span>` : ''}
      </div>
      ${s.note ? `<p class="log-note">"${s.note}"</p>` : ''}
      <button class="log-delete ghost-btn" data-id="${s.id}" type="button">✕ Supprimer</button>
    </div>
  `).join('');

  container.querySelectorAll('.log-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteSession(Number(btn.dataset.id)));
  });
}

document.addEventListener('DOMContentLoaded', renderHistory);
