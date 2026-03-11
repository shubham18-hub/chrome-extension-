// SnackSense Popup Script with AI
console.log('SnackSense popup.js loaded');

// Import AI Engine (inline for simplicity)
const AI = {
  async generateRecommendations(profile) {
    const recommendations = [];
    
    // Profile completeness check
    if (!profile.diseases?.length && !profile.allergies?.length && !profile.medications?.length) {
      recommendations.push({
        icon: '👤',
        title: 'Complete Your Profile',
        message: 'Add your health conditions for AI-powered recommendations',
        priority: 'high'
      });
    }
    
    // Disease-specific AI recommendations
    if (profile.diseases?.includes('Diabetes')) {
      recommendations.push({
        icon: '🍎',
        title: 'AI Tip: Diabetes Management',
        message: 'Choose low-glycemic foods and monitor carbohydrate intake',
        alternatives: ['Sugar-free options', 'Whole grains', 'Nuts & seeds']
      });
    }
    
    if (profile.diseases?.includes('Hypertension')) {
      recommendations.push({
        icon: '🧂',
        title: 'AI Tip: Blood Pressure Control',
        message: 'Limit sodium to less than 1500mg per day',
        alternatives: ['Fresh fruits', 'Unsalted nuts', 'Herbs for flavor']
      });
    }
    
    // Allergy alerts
    if (profile.allergies?.includes('Peanuts')) {
      recommendations.push({
        icon: '⚠️',
        title: 'AI Alert: Peanut Allergy',
        message: 'Always check for cross-contamination warnings',
        alternatives: ['Sunflower butter', 'Almond butter', 'Tahini']
      });
    }
    
    // General wellness tip
    const tips = [
      'Read nutrition labels - focus on serving size first',
      'Choose products with fewer than 5 ingredients',
      'Look for whole grains as the first ingredient',
      'Avoid added sugars in the first 3 ingredients'
    ];
    recommendations.push({
      icon: '💡',
      title: 'Smart Shopping Tip',
      message: tips[Math.floor(Math.random() * tips.length)]
    });
    
    return recommendations;
  },
  
  async askQuestion(question, profile) {
    // Simulate AI response
    const responses = {
      'safe': 'Based on your profile, I analyze products for potential health risks. Add your conditions for personalized alerts!',
      'diabetes': 'For diabetes, focus on low-glycemic foods, avoid added sugars, and monitor portion sizes. I can help identify risky products!',
      'allergy': 'Always read labels carefully. I scan for allergens and cross-contamination warnings based on your profile.',
      'alternative': 'I suggest healthier alternatives based on your health conditions. Try the suggestions above!',
      'how': 'I use AI to analyze product names and ingredients against your health profile, checking for allergens, disease triggers, and medication interactions.',
      'default': 'I\'m your AI health assistant! I analyze products while you shop and provide personalized recommendations. Ask me about diabetes, allergies, or safe alternatives!'
    };
    
    const q = question.toLowerCase();
    if (q.includes('safe') || q.includes('eat')) return responses.safe;
    if (q.includes('diabetes') || q.includes('sugar')) return responses.diabetes;
    if (q.includes('allergy') || q.includes('allergic')) return responses.allergy;
    if (q.includes('alternative') || q.includes('instead') || q.includes('better')) return responses.alternative;
    if (q.includes('how') || q.includes('work')) return responses.how;
    
    return responses.default;
  }
};

// Profile data
let profile = {
  age: 30,
  gender: 'Male',
  diseases: [],
  allergies: [],
  medications: []
};

// Show toast notification
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Add item to profile
function addItem(type, value) {
  if (!value || profile[type].includes(value)) {
    if (value) showToast(`${value} already added`, 'error');
    return false;
  }
  
  profile[type].push(value);
  updateSection(type);
  showToast(`Added ${value}`, 'success');
  console.log(`Added ${value} to ${type}`);
  return true;
}

// Remove item from profile
function removeItem(type, value) {
  profile[type] = profile[type].filter(item => item !== value);
  updateSection(type);
  showToast(`Removed ${value}`, 'info');
  console.log(`Removed ${value} from ${type}`);
}

// Update section display
function updateSection(type) {
  const container = document.getElementById(`${type}-selected`);
  container.innerHTML = '';
  
  profile[type].forEach(item => {
    const chip = document.createElement('div');
    chip.className = 'selected-chip';
    chip.innerHTML = `${item} <span class="close">×</span>`;
    
    chip.querySelector('.close').addEventListener('click', () => {
      removeItem(type, item);
    });
    
    container.appendChild(chip);
  });
}

// Update all sections
function updateAll() {
  document.getElementById('age-slider').value = profile.age;
  document.getElementById('age-display').textContent = profile.age;
  document.getElementById('gender-select').value = profile.gender;
  
  updateSection('diseases');
  updateSection('allergies');
  updateSection('medications');
  updateAIRecommendations();
}

// Update AI recommendations
async function updateAIRecommendations() {
  const container = document.getElementById('ai-recommendations');
  container.innerHTML = '<div class="ai-loading">Analyzing your profile...</div>';
  
  setTimeout(async () => {
    const recommendations = await AI.generateRecommendations(profile);
    
    if (recommendations.length === 0) {
      container.innerHTML = '<div class="ai-card"><div class="ai-card-body">Add your health info to get AI recommendations!</div></div>';
      return;
    }
    
    container.innerHTML = '';
    recommendations.forEach(rec => {
      const card = document.createElement('div');
      card.className = 'ai-card';
      
      let html = `
        <div class="ai-card-header">
          <span>${rec.icon}</span>
          <span>${rec.title}</span>
        </div>
        <div class="ai-card-body">${rec.message}</div>
      `;
      
      if (rec.alternatives) {
        html += '<div class="ai-alternatives">';
        rec.alternatives.forEach(alt => {
          html += `<span class="ai-alt-chip">${alt}</span>`;
        });
        html += '</div>';
      }
      
      card.innerHTML = html;
      container.appendChild(card);
    });
  }, 800);
}

// Save profile
async function saveProfile() {
  try {
    // Save with both keys for compatibility
    await chrome.storage.local.set({ 
      snackSenseProfile: profile,
      healthProfile: profile 
    });
    showToast('Profile saved successfully! 🛡️', 'success');
    console.log('Profile saved:', profile);
  } catch (e) {
    showToast('Failed to save profile', 'error');
    console.error('Save error:', e);
  }
}

// Load profile
async function loadProfile() {
  try {
    const result = await chrome.storage.local.get(['snackSenseProfile', 'healthProfile']);
    if (result.snackSenseProfile) {
      profile = { ...profile, ...result.snackSenseProfile };
      console.log('Profile loaded:', profile);
    } else if (result.healthProfile) {
      profile = { ...profile, ...result.healthProfile };
      console.log('Profile loaded from healthProfile:', profile);
    }
  } catch (e) {
    console.log('Working offline');
  }
}

// Load demo profile
function loadDemo() {
  profile = {
    age: 45,
    gender: 'Male',
    diseases: ['Diabetes', 'Hypertension'],
    allergies: ['Peanuts'],
    medications: ['Metformin', 'Lisinopril']
  };
  updateAll();
  showToast('Demo profile loaded!', 'success');
  console.log('Demo loaded');
}

// Clear profile
function clearProfile() {
  if (confirm('Clear all profile data?')) {
    profile = {
      age: 30,
      gender: 'Male',
      diseases: [],
      allergies: [],
      medications: []
    };
    updateAll();
    showToast('Profile cleared', 'info');
    console.log('Profile cleared');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  console.log('DOM loaded, initializing...');
  
  // Load saved profile
  await loadProfile();
  updateAll();
  
  // Age slider
  document.getElementById('age-slider').addEventListener('input', (e) => {
    profile.age = parseInt(e.target.value);
    document.getElementById('age-display').textContent = profile.age;
  });
  
  // Gender select
  document.getElementById('gender-select').addEventListener('change', (e) => {
    profile.gender = e.target.value;
  });
  
  // Input fields
  ['diseases', 'allergies', 'medications'].forEach(type => {
    const input = document.getElementById(`${type}-input`);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const value = e.target.value.trim();
        if (addItem(type, value)) {
          e.target.value = '';
        }
      }
    });
  });
  
  // Suggestion chips
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const type = chip.dataset.type;
      const value = chip.dataset.value;
      addItem(type, value);
    });
  });
  
  // Buttons
  document.getElementById('save-btn').addEventListener('click', saveProfile);
  document.getElementById('demo-btn').addEventListener('click', loadDemo);
  document.getElementById('clear-btn').addEventListener('click', clearProfile);
  
  // AI Assistant
  document.getElementById('ask-ai-btn').addEventListener('click', async () => {
    const question = document.getElementById('ai-question').value.trim();
    if (!question) {
      showToast('Please ask a question!', 'error');
      return;
    }
    
    const responseDiv = document.getElementById('ai-response');
    responseDiv.textContent = 'AI is thinking...';
    responseDiv.classList.add('show');
    
    setTimeout(async () => {
      const answer = await AI.askQuestion(question, profile);
      responseDiv.textContent = `🤖 ${answer}`;
      document.getElementById('ai-question').value = '';
    }, 1000);
  });
  
  document.getElementById('ai-question').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('ask-ai-btn').click();
    }
  });
  
  showToast('SnackSense AI ready! 🤖', 'success');
  console.log('SnackSense initialized successfully');
});
