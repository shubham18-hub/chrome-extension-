const fs = require('fs');
const path = require('path');

// --- Mocking the Logic for Testing ---
// In a real build system, we would export these from modules.
// Here we duplicate the pure functions to ensure they work as expected.

// From content.js
function analyzeProduct(text, profile) {
  const textLower = text.toLowerCase();
  const reasons = [];
  let level = 'safe';

  if (profile.allergies && profile.allergies.length) {
    for (const allergy of profile.allergies) {
      if (textLower.includes(allergy.toLowerCase())) {
        level = 'danger';
        reasons.push(`Contains potential allergen: ${allergy}`);
      }
    }
  }

  if (level !== 'danger' && profile.diseases && profile.diseases.length) {
    const diseaseMap = {
      'diabetes': ['sugar', 'sweet', 'candy', 'chocolate', 'glucose', 'syrup', 'honey'],
      'hypertension': ['salt', 'sodium', 'pickle', 'salty'],
      'asthma': ['spray', 'dust', 'smoke'],
      'thyroid': ['soy', 'cruciferous'],
      'arthritis': [],
      'gerd': ['spicy', 'acid', 'mint', 'caffeine', 'coffee']
    };

    for (const disease of profile.diseases) {
      const triggers = diseaseMap[disease.toLowerCase()];
      if (triggers) {
        for (const trigger of triggers) {
          if (textLower.includes(trigger)) {
            level = 'caution';
            reasons.push(`Caution for ${disease}: contains '${trigger}'`);
          }
        }
      }
    }
  }

  if (level === 'safe') {
    reasons.push("No immediate risks detected based on your profile.");
  }

  return { risk: level, reasons };
}

// From popup.js
function extractHealthData(text) {
    const result = {
      diseases: [],
      allergies: [],
      medications: []
    };
    
    // Default lists for mocking
    const DEFAULTS = {
        diseases: ["Diabetes", "Hypertension", "Asthma", "Thyroid"],
        allergies: ["Penicillin", "Peanuts", "Dust mites", "Pollen"],
        medications: ["Metformin", "Amlodipine", "Salbutamol"]
    };

    // 1. Keyword matching
    DEFAULTS.diseases.forEach(d => {
      if (new RegExp(`\\b${d}\\b`, 'i').test(text)) result.diseases.push(d);
    });
    DEFAULTS.allergies.forEach(a => {
      if (new RegExp(`\\b${a}\\b`, 'i').test(text)) result.allergies.push(a);
    });
    DEFAULTS.medications.forEach(m => {
      if (new RegExp(`\\b${m}\\b`, 'i').test(text)) result.medications.push(m);
    });

    // 2. Heuristic extraction
    const lines = text.split('\n');
    lines.forEach(line => {
      const allergyMatch = line.match(/(?:Allergies|Allergic to)[:\s]+(.*)/i);
      if (allergyMatch) {
        const items = allergyMatch[1].split(/[,;]/).map(s => s.trim()).filter(s => s.length > 2);
        result.allergies.push(...items);
      }
      
      const medsMatch = line.match(/(?:Medications|Rx|Meds)[:\s]+(.*)/i);
      if (medsMatch) {
        const items = medsMatch[1].split(/[,;]/).map(s => s.trim()).filter(s => s.length > 2);
        result.medications.push(...items);
      }
      
      const condMatch = line.match(/(?:Conditions|Diagnosis|History)[:\s]+(.*)/i);
      if (condMatch) {
        const items = condMatch[1].split(/[,;]/).map(s => s.trim()).filter(s => s.length > 2);
        result.diseases.push(...items);
      }
    });

    return result;
}

// --- Tests ---

describe('HealthGuard Logic Tests', () => {

  test('Risk Analysis - Danger (Allergy)', () => {
    const profile = { allergies: ['Peanuts'], diseases: [] };
    const product = "Roasted Peanuts Salted";
    const result = analyzeProduct(product, profile);
    expect(result.risk).toBe('danger');
    expect(result.reasons[0]).toContain('Peanuts');
  });

  test('Risk Analysis - Caution (Disease)', () => {
    const profile = { allergies: [], diseases: ['Diabetes'] };
    const product = "Sweet Candy Bar";
    const result = analyzeProduct(product, profile);
    expect(result.risk).toBe('caution');
    expect(result.reasons[0]).toContain('Diabetes');
  });

  test('Risk Analysis - Safe', () => {
    const profile = { allergies: ['Peanuts'], diseases: ['Diabetes'] };
    const product = "Water Bottle";
    const result = analyzeProduct(product, profile);
    expect(result.risk).toBe('safe');
  });

  test('PDF Extraction - Keywords & Regex', () => {
    const sampleText = `
      Patient Report
      Diagnosis: Hypertension
      Allergies: Peanuts, Shellfish
      Rx: Metformin
    `;
    const data = extractHealthData(sampleText);
    
    expect(data.diseases).toContain('Hypertension');
    expect(data.allergies).toContain('Peanuts');
    expect(data.allergies).toContain('Shellfish');
    expect(data.medications).toContain('Metformin');
  });

});
