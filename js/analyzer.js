export class ProductAnalyzer {
  constructor(rules) {
    this.rules = rules;
    this.diseaseMap = {};
    this.drugMap = {};
    this.consumableKeywords = [
      'Tablet', 'Capsule', 'Syrup', 'Cream', 'Gel', 'Oil', 'Powder', 'Supplement', 'Vitamin', 'Protein', 'Tea', 'Coffee', 'Drink', 'Food', 'Snack', 'Chocolate', 'Biscuit', 'Cookie', 'Juice', 'Shampoo', 'Lotion', 'Soap', 'Wash', 'Toothpaste', 'Medicine', 'Nut', 'Peanut', 'Masala', 'Pack', 'Bottle', 'Jar', 'Can', 'Box', 'Fresh', 'Organic', 'Natural', 'Butter', 'Sauce', 'Spice', 'Rice', 'Flour', 'Sugar', 'Salt', 'Milk', 'Dairy', 'Cheese', 'Paneer'
    ];
  }

  async loadData() {
    try {
      const [diseaseData, drugData] = await Promise.all([
        fetch(chrome.runtime.getURL('data/disease_triggers.json')).then(r => r.json()),
        fetch(chrome.runtime.getURL('data/drug_interactions.json')).then(r => r.json())
      ]);
      this.diseaseMap = diseaseData;
      this.drugMap = drugData;
    } catch (e) {
      console.error("HealthGuard: Failed to load analysis data.", e);
    }
  }

  isConsumable(text) {
    const hostname = window.location.hostname;
    if (hostname.includes('1mg') || hostname.includes('pharmeasy') || hostname.includes('netmeds') || hostname.includes('apollo')) {
      return true;
    }
    return this.consumableKeywords.some(k => text.toLowerCase().includes(k.toLowerCase()));
  }

  analyze(text, profile) {
    const textLower = text.toLowerCase();
    const details = {
      allergies: [],
      diseases: [],
      medications: [],
      others: []
    };
    let level = 'safe';
    let stars = 1;

    // Check Allergies
    if (profile.allergies?.length) {
      for (const allergy of profile.allergies) {
        const regex = new RegExp(allergy.length < 4 ? `\b${allergy}\b` : allergy, 'i');
        if (regex.test(textLower)) {
          level = 'danger';
          details.allergies.push({ allergy, msg: `Contains allergen: ${allergy}`, type: 'allergy' });
        }
      }
    }

    // Check Disease Contraindications
    if (profile.diseases?.length) {
      for (const disease of profile.diseases) {
        const triggers = this.diseaseMap[disease.toLowerCase()];
        if (triggers) {
          for (const trigger of triggers) {
            const regex = new RegExp(`\b${trigger}\b`, 'i');
            if (regex.test(textLower)) {
              if (level !== 'danger') level = 'caution';
              details.diseases.push({ disease, trigger, msg: `May affect ${disease} (contains '${trigger}')`, type: 'disease' });
              break;
            }
          }
        }
      }
    }

    // Check Drug-Food Interactions
    if (profile.medications?.length) {
      for (const med of profile.medications) {
        const medLower = med.toLowerCase();
        let foundTriggers = [];
        Object.keys(this.drugMap).forEach(key => {
          if (medLower.includes(key)) {
            foundTriggers.push(...this.drugMap[key]);
          }
        });

        if (foundTriggers.length > 0) {
          for (const trigger of foundTriggers) {
            const regex = new RegExp(`\b${trigger}\b`, 'i');
            if (regex.test(textLower)) {
              if (level !== 'danger') level = 'caution';
              details.medications.push({ medication: med, trigger, msg: `Interaction risk with ${med} (contains '${trigger}')`, type: 'medication' });
              break;
            }
          }
        }
      }
    }
    
    if (this.rules) {
        const keys = profile.diseases?.map(d => d.toLowerCase()).filter(d => ['hypertension', 'diabetes', 'kidney', 'pregnancy'].includes(d)) || [];
        keys.push('generic');
        keys.forEach(k => {
            const list = this.rules.CONTRAINDICATIONS[k] || [];
            list.forEach(term => {
                if (this.rules.fuzzyMatch(text, term)) {
                    if (level !== 'danger') level = 'caution';
                    details.diseases.push({ disease: k, trigger: term, msg: `Contraindication: ${term}`, type: 'contraindication' });
                }
            });
        });
        const allItems = [...details.allergies, ...details.diseases, ...details.medications];
        if (allItems.length) {
            stars = Math.max(...allItems.map(this.rules.severityScore));
            if (level === 'danger') stars = Math.max(stars, 5);
        }
    }

    if (level === 'safe') {
      details.others.push("No immediate risks detected based on your profile.");
    }

    return { risk: level, details, stars };
  }
}