function renderNavigation() {
  const nav = document.querySelector('nav.app-nav');
  if (!nav) return;

  const apps = [
    { id: 'dashboard', label: '🏠 Accueil', path: 'index.html' },
    { id: 'plan', label: '📅 Plan annuel', path: 'plan-annuel.html' },
    { id: 'session', label: '🚴 Séance du jour', path: 'session-du-jour.html' },
    { id: 'nutrition', label: '🥗 Nutrition', path: 'nutrition.html' },
    { id: 'offbike', label: '💪 Hors-vélo', path: 'offbike.html' },
    { id: 'ia', label: '🤖 IA assistant', path: 'ia-assistant.html' },
    { id: 'practices', label: '✅ Bonnes pratiques', path: 'bonnes-pratiques.html' }
  ];

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  nav.innerHTML = `
    <div class="nav-brand">
      <h3>Road to Lille-Hardelot</h3>
    </div>
    <ul class="nav-list">
      ${apps.map(app => `
        <li>
          <a href="${app.path}" class="nav-link ${currentFile === app.path ? 'active' : ''}">
            ${app.label}
          </a>
        </li>
      `).join('')}
    </ul>
  `;
}

document.addEventListener('DOMContentLoaded', renderNavigation);
