const aiPrompt = document.querySelector('#ai-prompt');
const copyPromptButton = document.querySelector('#copy-prompt');
const enrichPromptButton = document.querySelector('#enrich-prompt');
const promptContext = document.querySelector('#prompt-context');

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(aiPrompt.value);
    copyPromptButton.textContent = 'Prompt copié';
    window.setTimeout(() => {
      copyPromptButton.textContent = 'Copier le prompt';
    }, 1800);
  } catch {
    copyPromptButton.textContent = 'Copie manuelle nécessaire';
  }
}

function enrichPrompt() {
  const extraContext = promptContext.value.trim();

  if (!extraContext) {
    promptContext.focus();
    return;
  }

  aiPrompt.value = `${aiPrompt.value}\n\nContexte du jour: ${extraContext}. Adapte la séance en conséquence.`;
  promptContext.value = '';
}

if (copyPromptButton) {
  copyPromptButton.addEventListener('click', copyPrompt);
}

if (enrichPromptButton) {
  enrichPromptButton.addEventListener('click', enrichPrompt);
}
