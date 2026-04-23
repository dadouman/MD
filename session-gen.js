const sessionForm = document.querySelector('#session-builder');
const sessionOutput = document.querySelector('#session-output');

// Pré-sélectionne le jour courant
if (sessionForm) {
  const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const todayName = days[new Date().getDay()];
  const daySelect = sessionForm.querySelector('[name="day"]');
  if (daySelect) {
    const match = [...daySelect.options].find(o => o.text === todayName);
    if (match) match.selected = true;
  }
}

function chooseSession(values) {
  const duration = Number(values.duration);
  const fatigueHigh = values.fatigue === 'high' || values.legs === 'heavy';
  const recoveryDay = values.focus === 'recovery' || values.day === 'Lundi';
  const longRideWindow = values.day === 'Samedi' || values.day === 'Dimanche';

  if (fatigueHigh) {
    return {
      title: 'Récupération active',
      objective: 'Faire circuler sans ajouter de fatigue.',
      blocks: [
        '10 min très faciles, cadence souple',
        `${Math.max(duration - 20, 10)} min endurance légère en RPE 2-3`,
        '5 à 10 min retour au calme'
      ],
      notes: [
        'Si la sensation est mauvaise après 15 min, transforme la séance en mobilité + marche.',
        'Garde une fréquence de pédalage légère et évite les bosses en force.',
        'Hydratation simple, pas de recherche de performance aujourd hui.'
      ]
    };
  }

  if (recoveryDay) {
    return {
      title: 'Base facile',
      objective: 'Consolider l endurance et repartir frais demain.',
      blocks: [
        '12 min échauffement progressif',
        `${Math.max(duration - 22, 15)} min en RPE 3, respiration facile, conversation possible`,
        '8 à 10 min retour au calme'
      ],
      notes: [
        'Surveille la facilité réelle: si tu forces, tu vas trop vite.',
        'Travaille ta position et la fluidité du pédalage.',
        'Option fin de séance: 4 x 20 s vélocité, récupération complète.'
      ]
    };
  }

  if (longRideWindow && duration >= 120) {
    return {
      title: 'Sortie longue structurée',
      objective: 'Construire la tenue longue durée et pratiquer le ravitaillement.',
      blocks: [
        '20 min faciles pour s installer',
        `${Math.round(duration * 0.55)} min endurance stable en RPE 3`,
        `${Math.min(40, Math.round(duration * 0.2))} min à tempo léger en RPE 5 avec terrain roulant`,
        '10 à 15 min retour au calme'
      ],
      notes: [
        'Commence à manger tôt, idéalement avant 45 min.',
        'Reste discipliné sur la première moitié de la sortie.',
        'Si vent fort ou terrain mixte, garde la logique d effort et non la vitesse.'
      ]
    };
  }

  if (values.focus === 'tempo') {
    return {
      title: 'Tempo contrôlé',
      objective: 'Apprendre à tenir une allure soutenue sans dérive.',
      blocks: [
        '15 min échauffement progressif',
        '3 x 8 min en RPE 6 avec 3 min souples entre chaque bloc',
        `${Math.max(duration - 48, 5)} min endurance facile`,
        '5 min retour au calme'
      ],
      notes: [
        'Tu dois finir propre, pas détruit.',
        'En intérieur, privilégie une cadence stable et une résistance constante.',
        'Si tu plafonnes au deuxième bloc, reste en endurance pour la suite.'
      ]
    };
  }

  if (values.focus === 'strength') {
    return {
      title: 'Force / vélocité',
      objective: 'Améliorer la coordination et le couple sans te griller.',
      blocks: [
        '15 min faciles',
        '6 x 3 min assis à basse cadence 55-65 rpm en RPE 5, récupération 3 min souple',
        `${Math.max(duration - 51, 5)} min de pédalage souple`,
        '5 min retour au calme'
      ],
      notes: [
        'Pas de force maximale. Tu restes fluide et sous contrôle.',
        'Si les genoux n aiment pas, remplace par 6 x 30 s vélocité haute cadence.',
        'Parfait sur faux plat ou home trainer.'
      ]
    };
  }

  return {
    title: 'Endurance avec variations',
    objective: 'Faire de la qualité légère sans casser la récupération.',
    blocks: [
      '12 min faciles',
      '4 x 4 min en RPE 5 avec 2 min souples',
      `${Math.max(duration - 36, 10)} min endurance facile`,
      '6 à 8 min retour au calme'
    ],
    notes: [
      'Bonne séance de semaine si les jambes sont correctes.',
      'Garde une sensation de réserve à la fin.',
      'Si le terrain n est pas pratique, roule en endurance continue.'
    ]
  };
}

function renderSession(event) {
  event.preventDefault();
  if (!sessionOutput) return;

  const formData = new FormData(sessionForm);
  const values = Object.fromEntries(formData.entries());
  const session = chooseSession(values);
  const duration = Number(values.duration);
  const fueling = duration >= 90
    ? 'Prévois une boisson + 30 à 45 g de glucides par heure.'
    : 'Eau souvent suffisante, sauf si séance intense ou à jeun évité.';

  sessionOutput.classList.remove('fresh');
  // Force reflow to restart animation
  void sessionOutput.offsetWidth;
  sessionOutput.classList.add('fresh');

  sessionOutput.innerHTML = `
    <h3>${session.title}</h3>
    <p><strong>Objectif:</strong> ${session.objective}</p>
    <p><strong>Terrain conseillé:</strong> ${values.terrain === 'indoor' ? 'home trainer ou parcours sans contraintes' : values.terrain === 'mixed' ? 'parcours simple en gérant le vent et le revêtement' : 'route régulière'}</p>
    <ul>
      ${session.blocks.map((block) => `<li>${block}</li>`).join('')}
    </ul>
    <p><strong>Nutrition:</strong> ${fueling}</p>
    <p><strong>Points de vigilance:</strong></p>
    <ul>
      ${session.notes.map((note) => `<li>${note}</li>`).join('')}
    </ul>
  `;

  sessionOutput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  showSaveWidget(values, session.title);
}

if (sessionForm) {
  sessionForm.addEventListener('submit', renderSession);
}

// ─── Segmented controls dans le formulaire ────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Segmented controls (builder form)
  document.querySelectorAll('.seg-control').forEach(control => {
    control.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        control.querySelectorAll('button').forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        const hidden = document.querySelector(`input[name="${control.dataset.name}"]`);
        if (hidden) hidden.value = btn.dataset.value;
      });
      btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
    });
  });

  // RPE buttons
  document.querySelectorAll('#rpe-buttons button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#rpe-buttons button').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const hidden = document.querySelector('#rpe-felt');
      if (hidden) hidden.value = btn.dataset.rpe;
    });
    btn.setAttribute('aria-pressed', 'false');
  });

  // Collapsible metrics toggle
  const metricsToggle = document.querySelector('#metrics-toggle');
  const metricsSection = document.querySelector('#metrics-section');
  if (metricsToggle && metricsSection) {
    metricsToggle.addEventListener('click', () => {
      const isOpen = metricsSection.classList.toggle('open');
      metricsToggle.classList.toggle('open', isOpen);
      metricsToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Star rating
  document.querySelectorAll('#star-rating button').forEach((btn, i) => {
    btn.addEventListener('click', () => setStarRating(i + 1));
    btn.addEventListener('mouseenter', () => {
      document.querySelectorAll('#star-rating button').forEach((b, j) => {
        b.classList.toggle('hovered', j <= i);
      });
    });
    btn.addEventListener('mouseleave', () => {
      document.querySelectorAll('#star-rating button').forEach(b => b.classList.remove('hovered'));
    });
  });

  // Save button
  const saveBtn = document.querySelector('#save-session-btn');
  if (!saveBtn) return;

  saveBtn.addEventListener('click', () => {
    if (!pendingSessionData || currentRating === 0) {
      const stars = document.querySelector('#star-rating');
      if (stars) {
        stars.classList.add('shake');
        setTimeout(() => stars.classList.remove('shake'), 600);
      }
      return;
    }

    const rpe  = document.querySelector('#rpe-felt')?.value || '';
    const note = document.querySelector('#session-note')?.value.trim() || '';
    const numVal = id => { const v = document.querySelector(`#${id}`)?.value; return v !== '' && v != null ? Number(v) : null; };

    if (typeof saveSession === 'function') {
      saveSession({
        ...pendingSessionData,
        date: new Date().toISOString(),
        rating: currentRating,
        rpe_felt:  rpe ? Number(rpe) : null,
        distance:  numVal('session-distance'),
        calories:  numVal('session-calories'),
        hr_avg:    numVal('session-hr-avg'),
        hr_max:    numVal('session-hr-max'),
        hr_min:    numVal('session-hr-min'),
        speed_avg: numVal('session-speed-avg'),
        speed_max: numVal('session-speed-max'),
        note,
      });
    }

    const widget = document.querySelector('#session-save');
    if (widget) widget.classList.add('saved');
    saveBtn.textContent = '✓ Séance enregistrée !';
    saveBtn.disabled = true;

    setTimeout(() => {
      if (widget) widget.classList.add('hidden');
      saveBtn.textContent = 'Enregistrer la séance';
      saveBtn.disabled = false;
      pendingSessionData = null;
      document.querySelector('#session-history')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1800);
  });
});

// ─── Widget de notation ───────────────────────────────────────

let pendingSessionData = null;
let currentRating = 0;

function showSaveWidget(formValues, sessionTitle) {
  const widget = document.querySelector('#session-save');
  if (!widget) return;

  pendingSessionData = { ...formValues, type: sessionTitle };
  currentRating = 0;
  widget.classList.remove('hidden', 'saved');
  setStarRating(0);

  // Reset RPE buttons
  document.querySelectorAll('#rpe-buttons button').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  const rpeFelt = document.querySelector('#rpe-felt');
  if (rpeFelt) rpeFelt.value = '';

  // Reset metrics inputs
  ['session-distance','session-calories','session-hr-avg','session-hr-max','session-hr-min','session-speed-avg','session-speed-max'].forEach(id => {
    const el = document.querySelector(`#${id}`);
    if (el) el.value = '';
  });

  // Reset collapsible
  const metricsSection = document.querySelector('#metrics-section');
  const metricsToggle  = document.querySelector('#metrics-toggle');
  if (metricsSection) metricsSection.classList.remove('open');
  if (metricsToggle)  { metricsToggle.classList.remove('open'); metricsToggle.setAttribute('aria-expanded', 'false'); }

  const noteInput = document.querySelector('#session-note');
  if (noteInput) noteInput.value = '';

  widget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setStarRating(val) {
  currentRating = val;
  document.querySelectorAll('#star-rating button').forEach((btn, i) => {
    btn.classList.toggle('active', i < val);
    btn.setAttribute('aria-pressed', i < val ? 'true' : 'false');
    btn.classList.remove('hovered');
  });
}



