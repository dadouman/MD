const fuelDuration = document.querySelector('#fuel-duration');
const fuelOutput = document.querySelector('#fuel-output');
const durationDisplay = document.querySelector('#duration-display');

function renderFuelPlan() {
  const duration = Number(fuelDuration.value);
  const carbsPerHour = duration <= 60 ? 0 : duration <= 150 ? 40 : 60;
  const bottlesPerHour = duration <= 90 ? 0.5 : 0.75;
  const totalCarbs = Math.round((duration / 60) * carbsPerHour);
  const totalFluids = ((duration / 60) * bottlesPerHour).toFixed(1);

  if (durationDisplay) {
    durationDisplay.textContent = duration < 60 ? `${duration} min` : `${(duration / 60).toFixed(1)}h`;
  }

  fuelOutput.innerHTML = `
    <div>
      <span>Durée</span>
      <strong>${duration} min</strong>
    </div>
    <div>
      <span>Glucides ciblés</span>
      <strong>${totalCarbs} g</strong>
    </div>
    <div>
      <span>Liquides indicatifs</span>
      <strong>${totalFluids} L</strong>
    </div>
  `;
}

if (fuelDuration) {
  fuelDuration.addEventListener('input', renderFuelPlan);
  renderFuelPlan();
}
