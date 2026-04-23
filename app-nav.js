function renderNavigation() {
  const nav = document.querySelector('nav.app-nav');
  if (!nav) return;

  const apps = [
    { id: 'dashboard', icon: '🏠', label: 'Accueil',           path: 'index.html' },
    { id: 'plan',      icon: '📅', label: 'Plan annuel',       path: 'plan-annuel.html' },
    { id: 'session',   icon: '🚴', label: 'Séance du jour',    path: 'session-du-jour.html' },
    { id: 'nutrition', icon: '🥗', label: 'Nutrition',         path: 'nutrition.html' },
    { id: 'offbike',   icon: '💪', label: 'Hors-vélo',         path: 'offbike.html' },
    { id: 'ia',        icon: '🤖', label: 'IA assistant',      path: 'ia-assistant.html' },
    { id: 'practices', icon: '✅', label: 'Bonnes pratiques',  path: 'bonnes-pratiques.html' }
  ];

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  nav.innerHTML = `
    <div class="nav-brand">
      <h3>Road to Lille-Hardelot</h3>
    </div>
    <ul class="nav-list">
      ${apps.map(app => `
        <li>
          <a href="${app.path}" class="nav-link ${currentFile === app.path ? 'active' : ''}" title="${app.label}">
            <span class="nav-icon" aria-hidden="true">${app.icon}</span>
            <span class="nav-label">${app.label}</span>
          </a>
        </li>
      `).join('')}
    </ul>
  `;
}

document.addEventListener('DOMContentLoaded', renderNavigation);
