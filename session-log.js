const STORAGE_KEY = 'rdlh-sessions';
let historyFilter = 'all';

function getSessions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function getFilteredSessions() {
  const all = getSessions();
  if (historyFilter === 'week') {
    const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
    return all.filter(s => new Date(s.date).getTime() > cutoff);
  }
  if (historyFilter === 'month') {
    const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
    return all.filter(s => new Date(s.date).getTime() > cutoff);
  }
  return all;
}

function saveSession(entry) {
  const sessions = getSessions();
  sessions.unshift({ id: Date.now(), ...entry });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 200)));
  renderHistory();
}

function deleteSession(id) {
  const sessions = getSessions();
  const deleted = sessions.find(s => s.id === id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.filter(s => s.id !== id)));
  renderHistory();
  showToast('Séance supprimée', () => {
    const current = getSessions();
    current.push(deleted);
    current.sort((a, b) => b.id - a.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current.slice(0, 200)));
    renderHistory();
  });
}

// ─── Toast ────────────────────────────────────────────────────

let _toastTimer = null;
let _toastUndoFn = null;

function showToast(msg, undoFn = null) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  clearTimeout(_toastTimer);
  _toastUndoFn = undoFn;

  toast.innerHTML = undoFn
    ? `${msg} <button class="toast-undo" type="button">Annuler</button>`
    : msg;
  toast.classList.add('visible');

  toast.querySelector('.toast-undo')?.addEventListener('click', () => {
    toast.classList.remove('visible');
    clearTimeout(_toastTimer);
    if (_toastUndoFn) { _toastUndoFn(); _toastUndoFn = null; }
  });

  _toastTimer = setTimeout(() => { toast.classList.remove('visible'); _toastUndoFn = null; }, 4500);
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

function relativeTime(iso) {
  const diffMs   = Date.now() - new Date(iso).getTime();
  const diffDays = Math.floor(diffMs / (24 * 3600 * 1000));
  if (diffDays === 0) return 'Aujourd\'hui';
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7)  return `Il y a ${diffDays} j.`;
  return formatDate(iso);
}

function renderFilterBar(allCount) {
  const bar = document.querySelector('#history-filter');
  if (!bar) return;
  const filters = [
    { key: 'all',   label: `Tout (${allCount})` },
    { key: 'week',  label: '7 derniers jours' },
    { key: 'month', label: '30 derniers jours' },
  ];
  bar.innerHTML = filters.map(f =>
    `<button type="button" class="filter-pill${historyFilter === f.key ? ' active' : ''}" data-filter="${f.key}">${f.label}</button>`
  ).join('');
  bar.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      historyFilter = btn.dataset.filter;
      renderHistory();
    });
  });
}

function renderHistory() {
  const container = document.querySelector('#session-history');
  if (!container) return;

  const allSessions      = getSessions();
  const sessions         = getFilteredSessions();
  const statsBar         = document.querySelector('#history-stats');

  renderFilterBar(allSessions.length);

  if (allSessions.length === 0) {
    if (statsBar) statsBar.innerHTML = '';
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-state-icon">🚴</span>
        <p>Aucune séance enregistrée pour l'instant.<br>Génère ta première séance et note-la ici !</p>
      </div>`;
    return;
  }

  if (statsBar) {
    const base     = allSessions;
    const avgRating   = (base.reduce((s, e) => s + (e.rating || 0), 0) / base.length).toFixed(1);
    const avgDuration = Math.round(base.reduce((s, e) => s + (Number(e.duration) || 0), 0) / base.length);
    const rpeEntries  = base.filter(e => e.rpe_felt != null);
    const avgRpe      = rpeEntries.length
      ? (rpeEntries.reduce((s, e) => s + Number(e.rpe_felt), 0) / rpeEntries.length).toFixed(1)
      : '—';
    const distEntries = base.filter(e => e.distance != null);
    const totalDist   = distEntries.length
      ? distEntries.reduce((s, e) => s + Number(e.distance), 0).toFixed(1)
      : null;
    const weekAgo   = Date.now() - 7 * 24 * 3600 * 1000;
    const thisWeek  = base.filter(s => new Date(s.date).getTime() > weekAgo).length;

    statsBar.innerHTML = `
      <span>${base.length} séance${base.length > 1 ? 's' : ''}</span>
      <span>${thisWeek} cette semaine</span>
      <span>Note moy. ${avgRating}/5</span>
      <span>Durée moy. ${avgDuration} min</span>
      <span>RPE moy. ${avgRpe}</span>
      ${totalDist ? `<span>${totalDist} km total</span>` : ''}
    `;
  }

  if (sessions.length === 0) {
    container.innerHTML = `<p class="empty-state" style="padding:20px 0">Aucune séance sur cette période.</p>`;
    return;
  }

  container.innerHTML = sessions.map(s => `
    <div class="log-card">
      <div class="log-header">
        <div class="log-title-block">
          <strong class="log-title">${s.type}</strong>
          <span class="log-date">${relativeTime(s.date)} · ${s.day} · ${s.duration} min</span>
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
      ${(s.distance != null || s.calories != null || s.hr_avg != null || s.speed_avg != null) ? `
      <div class="log-metrics">
        ${s.distance  != null ? `<span class="metric"><span class="metric-val">${s.distance} km</span><span class="metric-lbl">Distance</span></span>` : ''}
        ${s.calories  != null ? `<span class="metric"><span class="metric-val">${s.calories} kcal</span><span class="metric-lbl">Calories</span></span>` : ''}
        ${s.hr_avg    != null ? `<span class="metric"><span class="metric-val">${s.hr_avg} bpm</span><span class="metric-lbl">FC moy</span></span>` : ''}
        ${s.hr_min    != null ? `<span class="metric"><span class="metric-val">${s.hr_min} bpm</span><span class="metric-lbl">FC min</span></span>` : ''}
        ${s.hr_max    != null ? `<span class="metric"><span class="metric-val">${s.hr_max} bpm</span><span class="metric-lbl">FC max</span></span>` : ''}
        ${s.speed_avg != null ? `<span class="metric"><span class="metric-val">${s.speed_avg} km/h</span><span class="metric-lbl">Vit. moy</span></span>` : ''}
        ${s.speed_max != null ? `<span class="metric"><span class="metric-val">${s.speed_max} km/h</span><span class="metric-lbl">Vit. max</span></span>` : ''}
      </div>` : ''}
      ${s.note ? `<p class="log-note">"${s.note}"</p>` : ''}
      <button class="log-delete ghost-btn" data-id="${s.id}" type="button">✕ Supprimer</button>
    </div>
  `).join('');

  container.querySelectorAll('.log-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteSession(Number(btn.dataset.id)));
  });
}

document.addEventListener('DOMContentLoaded', renderHistory);
