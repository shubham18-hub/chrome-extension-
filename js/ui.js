// Simple UI module without complex imports
export const els = {
  age: document.getElementById('age'),
  ageValue: document.getElementById('ageValue'),
  gender: document.getElementById('gender'),
  diseases: {
    input: document.getElementById('diseases-input'),
    selected: document.getElementById('diseases-selected'),
    suggestions: document.getElementById('diseases-suggestions')
  },
  allergies: {
    input: document.getElementById('allergies-input'),
    selected: document.getElementById('allergies-selected'),
    suggestions: document.getElementById('allergies-suggestions')
  },
  medications: {
    input: document.getElementById('medications-input'),
    selected: document.getElementById('medications-selected'),
    suggestions: document.getElementById('medications-suggestions')
  },
  dropZone: document.getElementById('drop-zone'),
  pdfUpload: document.getElementById('pdf-upload'),
  pdfStatus: document.getElementById('pdf-status'),
  btnSave: document.getElementById('btn-save'),
  btnLoadDemo: document.getElementById('btn-load-demo'),
  btnClear: document.getElementById('btn-clear')
};

// Simple toast function
function showToast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `hg-toast hg-${type}`;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function getTopSuggestions(type, profileManager) {
  const suggestions = profileManager.getSuggestions(type);
  const topSuggestions = {
    diseases: ['Diabetes', 'Hypertension', 'Asthma', 'GERD', 'Arthritis', 'High Cholesterol', 'Thyroid', 'Migraine', 'Heart Disease', 'Kidney Disease'],
    allergies: ['Peanuts', 'Shellfish', 'Milk', 'Eggs', 'Soy', 'Wheat', 'Tree nuts', 'Fish', 'Sesame', 'Sulfa drugs'],
    medications: ['Metformin', 'Lisinopril', 'Atorvastatin', 'Levothyroxine', 'Amlodipine', 'Omeprazole', 'Ibuprofen', 'Aspirin', 'Warfarin', 'Prednisone']
  };
  
  // Show top suggestions first, then other available ones
  const top = topSuggestions[type].filter(item => suggestions.includes(item));
  const others = suggestions.filter(item => !topSuggestions[type].includes(item)).slice(0, 12);
  
  return [...top, ...others].slice(0, 16); // Limit to 16 suggestions
}

function renderSmartInput(type, profileManager, renderFn) {
  const group = els[type];
  if (!group || !group.selected || !group.suggestions) {
    console.error(`Missing UI elements for ${type}`);
    return;
  }

  const profile = profileManager.getProfile();
  const selected = profile[type] || [];
  const suggestions = getTopSuggestions(type, profileManager);

  // Render Selected Chips
  group.selected.innerHTML = '';
  selected.forEach(item => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.innerHTML = `${item} <span class="close" data-val="${item}">×</span>`;
    chip.querySelector('.close').onclick = () => {
      profileManager.removeTag(type, item);
      renderFn();
      showToast(`Removed ${item}`, 'info');
    };
    group.selected.appendChild(chip);
  });

  // Render Suggestions
  group.suggestions.innerHTML = '';
  if (suggestions.length > 0) {
    // Add a small label for suggestions
    const suggestionsLabel = document.createElement('div');
    suggestionsLabel.className = 'suggestions-label';
    suggestionsLabel.textContent = 'Quick add:';
    suggestionsLabel.style.fontSize = '0.75rem';
    suggestionsLabel.style.fontWeight = '500';
    suggestionsLabel.style.color = 'var(--text-color-muted)';
    suggestionsLabel.style.marginBottom = '6px';
    suggestionsLabel.style.marginTop = '4px';
    group.suggestions.appendChild(suggestionsLabel);
    
    // Add suggestion chips
    suggestions.forEach(item => {
      const chip = document.createElement('div');
      chip.className = 'quick-chip';
      chip.textContent = `+ ${item}`;
      chip.onclick = () => {
        if (profileManager.addTag(type, item)) {
          renderFn();
          showToast(`Added ${item}`, 'success');
        } else {
          showToast(`${item} already added`, 'error');
        }
      };
      group.suggestions.appendChild(chip);
    });
  } else {
    // Show message if no suggestions available
    const noSuggestions = document.createElement('div');
    noSuggestions.textContent = 'All common items added! Type custom items above.';
    noSuggestions.style.fontSize = '0.8rem';
    noSuggestions.style.color = 'var(--text-color-muted)';
    noSuggestions.style.fontStyle = 'italic';
    group.suggestions.appendChild(noSuggestions);
  }
}

export function render(profileManager) {
  try {
    const profile = profileManager.getProfile();
    
    // Basics
    if (els.age && els.ageValue && els.gender) {
      els.age.value = profile.age;
      els.ageValue.textContent = profile.age;
      els.gender.value = profile.gender;
    }

    // Smart Inputs
    const renderAll = () => render(profileManager);
    renderSmartInput('diseases', profileManager, renderAll);
    renderSmartInput('allergies', profileManager, renderAll);
    renderSmartInput('medications', profileManager, renderAll);
    
    console.log('UI rendered successfully');
  } catch (error) {
    console.error('Error rendering UI:', error);
  }
}

export function attachEventListeners(profileManager, pdfHandler, renderFn) {
  try {
    // Basic Info - Fix age slider
    if (els.age && els.ageValue) {
      els.age.addEventListener('input', (e) => {
        els.ageValue.textContent = e.target.value;
        profileManager.updateBasicInfo(parseInt(e.target.value, 10), els.gender.value);
      });
    }

    if (els.gender) {
      els.gender.addEventListener('change', (e) => {
        profileManager.updateBasicInfo(parseInt(els.age.value, 10), e.target.value);
      });
    }

    // Smart Inputs
    ['diseases', 'allergies', 'medications'].forEach(type => {
      const input = els[type]?.input;
      if (!input) return;
      
      // Handle Enter key
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const value = e.target.value.trim();
          if (value && profileManager.addTag(type, value)) {
            e.target.value = '';
            renderFn();
            showToast(`Added ${value}`, 'success');
          } else if (value) {
            showToast(`${value} already added`, 'error');
          }
        }
      });
    });

    // Buttons
    if (els.btnSave) {
      els.btnSave.addEventListener('click', async () => {
        profileManager.updateBasicInfo(parseInt(els.age.value, 10), els.gender.value);
        try {
          await profileManager.saveProfile();
          showToast('Profile saved successfully! 🛡️', 'success');
        } catch (e) {
          showToast('Failed to save profile', 'error');
        }
      });
    }

    if (els.btnClear) {
      els.btnClear.addEventListener('click', async () => {
        if (confirm("Are you sure you want to clear your entire health profile?")) {
          await profileManager.clearProfile();
          renderFn();
          if (els.pdfStatus) els.pdfStatus.textContent = '';
          showToast('Profile cleared', 'info');
        }
      });
    }
    
    if (els.btnLoadDemo) {
      els.btnLoadDemo.addEventListener('click', () => {
        profileManager.loadDemoProfile();
        renderFn();
        showToast('Demo profile loaded - try browsing a shopping site!', 'info');
      });
    }

    // PDF Drop Zone
    if (els.dropZone && els.pdfUpload) {
      const pdfCallback = (result) => {
        if (result.error && els.pdfStatus) {
          els.pdfStatus.textContent = result.error;
          els.pdfStatus.className = "status-msg status-error";
          showToast(result.error, 'error');
        }
        if (result.status && els.pdfStatus) {
          els.pdfStatus.textContent = result.status;
          els.pdfStatus.className = "status-msg";
        }
        if (result.success && els.pdfStatus) {
          els.pdfStatus.textContent = result.success;
          els.pdfStatus.className = "status-msg status-success";
          showToast('Medical report processed successfully! 📋', 'success');
          renderFn();
        }
      };

      els.dropZone.addEventListener('click', () => els.pdfUpload.click());
      els.dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        els.dropZone.classList.add('drag-over');
      });
      els.dropZone.addEventListener('dragleave', () => els.dropZone.classList.remove('drag-over'));
      els.dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        els.dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
          pdfHandler(e.dataTransfer.files[0], profileManager, pdfCallback);
        }
      });
      els.pdfUpload.addEventListener('change', (e) => {
        if (e.target.files.length) {
          pdfHandler(e.target.files[0], profileManager, pdfCallback);
        }
      });
    }

    console.log('Event listeners attached successfully');
  } catch (error) {
    console.error('Error attaching event listeners:', error);
  }
}