export class ProfileManager {
  constructor() {
    this.DEFAULTS = {
      diseases: [],
      allergies: [],
      medications: []
    };
    this.currentProfile = {
      age: 30,
      gender: 'Male',
      diseases: [],
      allergies: [],
      medications: [],
      pdfText: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      analyticsOptIn: false
    };
  }

  async load() {
    await this.loadDefaults();
    await this.loadProfileFromStorage();
    return this.currentProfile;
  }

  async loadDefaults() {
    try {
      const [d, a, m] = await Promise.all([
        fetch(chrome.runtime.getURL('data/diseases.json')).then(r => r.json()),
        fetch(chrome.runtime.getURL('data/allergies.json')).then(r => r.json()),
        fetch(chrome.runtime.getURL('data/medications.json')).then(r => r.json())
      ]);
      this.DEFAULTS.diseases = d;
      this.DEFAULTS.allergies = a;
      this.DEFAULTS.medications = m;
    } catch (e) {
      console.error("Failed to load defaults", e);
    }
  }

  async loadProfileFromStorage() {
    try {
      const stored = await chrome.storage.local.get(['healthProfile', 'hg_analytics_opt_in']);
      if (stored.healthProfile) {
        this.currentProfile = { ...this.currentProfile, ...stored.healthProfile };
      }
      this.currentProfile.analyticsOptIn = Boolean(stored.hg_analytics_opt_in);
    } catch (e) {
      console.error('Storage unavailable, working offline', e);
      throw e;
    }
  }

  getProfile() {
    return this.currentProfile;
  }

  getSuggestions(type) {
    const selected = this.currentProfile[type];
    return this.DEFAULTS[type].filter(d => !selected.includes(d));
  }

  addTag(type, value) {
    if (!value) return false;
    const list = this.currentProfile[type];
    if (!list.some(i => i.toLowerCase() === value.toLowerCase())) {
      list.push(value);
      return true;
    }
    return false;
  }

  removeTag(type, value) {
    this.currentProfile[type] = this.currentProfile[type].filter(i => i !== value);
  }
  
  updatePdfText(text) {
    this.currentProfile.pdfText = text;
  }

  addBatch(extractedData) {
    let addedCount = 0;
    ['diseases', 'allergies', 'medications'].forEach(key => {
      extractedData[key].forEach(item => {
        if (this.addTag(key, item)) {
          addedCount++;
        }
      });
    });
    return addedCount;
  }

  async saveProfile() {
    this.currentProfile.updatedAt = Date.now();
    await chrome.storage.local.set({ healthProfile: this.currentProfile });
  }

  async clearProfile() {
    this.currentProfile = {
      age: 30,
      gender: 'Male',
      diseases: [],
      allergies: [],
      medications: [],
      pdfText: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      analyticsOptIn: this.currentProfile.analyticsOptIn 
    };
    await chrome.storage.local.remove('healthProfile');
    return this.currentProfile;
  }

  loadDemoProfile() {
    this.currentProfile = {
      ...this.currentProfile,
      age: 45,
      gender: 'Male',
      diseases: ['Diabetes', 'Hypertension'],
      allergies: ['Peanuts'],
      medications: ['Metformin'],
      pdfText: '...demo pdf text...',
      updatedAt: Date.now()
    };
    return this.currentProfile;
  }

  async setAnalyticsOptIn(value) {
    this.currentProfile.analyticsOptIn = value;
    await chrome.storage.local.set({ hg_analytics_opt_in: value });
  }

  updateBasicInfo(age, gender) {
    this.currentProfile.age = age;
    this.currentProfile.gender = gender;
  }
}
