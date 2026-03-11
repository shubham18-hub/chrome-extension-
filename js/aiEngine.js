// SnackSense AI Engine
// AI-powered health analysis and recommendations

export class AIEngine {
  constructor() {
    this.model = null;
    this.initialized = false;
  }

  // Initialize AI engine
  async initialize() {
    console.log('SnackSense AI: Initializing...');
    this.initialized = true;
    return true;
  }

  // AI-powered risk scoring (0-100)
  calculateRiskScore(product, profile) {
    let score = 0;
    let factors = [];

    // Allergy detection (highest priority)
    if (profile.allergies?.length) {
      profile.allergies.forEach(allergy => {
        if (this.fuzzyMatch(product, allergy)) {
          score += 40;
          factors.push({ type: 'allergy', severity: 'critical', item: allergy });
        }
      });
    }

    // Disease contraindications
    if (profile.diseases?.length) {
      const riskKeywords = {
        'diabetes': ['sugar', 'glucose', 'syrup', 'sweetened', 'candy', 'chocolate'],
        'hypertension': ['salt', 'sodium', 'salty', 'pickled', 'cured'],
        'heart disease': ['saturated fat', 'trans fat', 'cholesterol', 'fried'],
        'kidney disease': ['protein', 'potassium', 'phosphorus'],
        'celiac': ['wheat', 'gluten', 'barley', 'rye']
      };

      profile.diseases.forEach(disease => {
        const keywords = riskKeywords[disease.toLowerCase()] || [];
        keywords.forEach(keyword => {
          if (this.fuzzyMatch(product, keyword)) {
            score += 15;
            factors.push({ type: 'disease', severity: 'high', item: disease, trigger: keyword });
          }
        });
      });
    }

    // Medication interactions
    if (profile.medications?.length) {
      const interactions = {
        'warfarin': ['vitamin k', 'leafy greens', 'broccoli'],
        'metformin': ['alcohol', 'high sugar'],
        'statins': ['grapefruit'],
        'antibiotics': ['dairy', 'calcium']
      };

      profile.medications.forEach(med => {
        const triggers = interactions[med.toLowerCase()] || [];
        triggers.forEach(trigger => {
          if (this.fuzzyMatch(product, trigger)) {
            score += 20;
            factors.push({ type: 'medication', severity: 'high', item: med, trigger });
          }
        });
      });
    }

    // Age-based recommendations
    if (profile.age) {
      if (profile.age > 60) {
        if (this.fuzzyMatch(product, 'high sodium') || this.fuzzyMatch(product, 'processed')) {
          score += 5;
          factors.push({ type: 'age', severity: 'low', reason: 'High sodium not recommended for seniors' });
        }
      }
      if (profile.age < 25) {
        if (this.fuzzyMatch(product, 'energy drink') || this.fuzzyMatch(product, 'caffeine')) {
          score += 3;
          factors.push({ type: 'age', severity: 'low', reason: 'High caffeine content' });
        }
      }
    }

    return {
      score: Math.min(score, 100),
      level: this.getRiskLevel(score),
      factors,
      confidence: this.calculateConfidence(factors)
    };
  }

  // AI-powered personalized recommendations
  generateRecommendations(profile, currentProduct) {
    const recommendations = [];

    // Analyze profile completeness
    if (!profile.diseases?.length && !profile.allergies?.length && !profile.medications?.length) {
      recommendations.push({
        type: 'profile',
        priority: 'high',
        icon: '👤',
        title: 'Complete Your Profile',
        message: 'Add your health conditions for personalized recommendations',
        action: 'open_profile'
      });
    }

    // Disease-specific recommendations
    if (profile.diseases?.includes('Diabetes')) {
      recommendations.push({
        type: 'health',
        priority: 'medium',
        icon: '🍎',
        title: 'Diabetes-Friendly Alternatives',
        message: 'Look for sugar-free or low-glycemic options',
        alternatives: ['Sugar-free chocolate', 'Dark chocolate (70%+)', 'Nuts and seeds']
      });
    }

    if (profile.diseases?.includes('Hypertension')) {
      recommendations.push({
        type: 'health',
        priority: 'medium',
        icon: '🧂',
        title: 'Low-Sodium Options',
        message: 'Choose products with less than 140mg sodium per serving',
        alternatives: ['Unsalted nuts', 'Fresh fruits', 'Low-sodium snacks']
      });
    }

    // Allergy-based recommendations
    if (profile.allergies?.includes('Peanuts')) {
      recommendations.push({
        type: 'safety',
        priority: 'high',
        icon: '⚠️',
        title: 'Peanut Allergy Alert',
        message: 'Always check for "may contain peanuts" warnings',
        alternatives: ['Sunflower seed butter', 'Almond butter', 'Cashew butter']
      });
    }

    // AI-generated healthy alternatives
    if (currentProduct) {
      const alternatives = this.suggestAlternatives(currentProduct, profile);
      if (alternatives.length > 0) {
        recommendations.push({
          type: 'alternatives',
          priority: 'medium',
          icon: '✨',
          title: 'AI-Suggested Alternatives',
          message: 'Healthier options based on your profile',
          alternatives
        });
      }
    }

    // Wellness tips
    recommendations.push({
      type: 'tip',
      priority: 'low',
      icon: '💡',
      title: 'Smart Shopping Tip',
      message: this.getRandomTip(profile),
      action: 'learn_more'
    });

    return recommendations;
  }

  // AI chat assistant
  async askAI(question, profile) {
    // Simulate AI response (in production, this would call an LLM API)
    const responses = {
      'safe': 'Based on your profile, this product appears safe for consumption. However, always check the full ingredient list.',
      'alternatives': 'I recommend looking for products with natural sweeteners, lower sodium, and whole grain ingredients.',
      'diabetes': 'For diabetes management, focus on low-glycemic foods, avoid added sugars, and monitor portion sizes.',
      'allergies': 'Always read labels carefully. Look for "may contain" warnings and cross-contamination notices.',
      'general': 'I analyze products based on your health profile. Add more details for better recommendations!'
    };

    // Simple keyword matching (replace with real AI in production)
    const lowerQ = question.toLowerCase();
    if (lowerQ.includes('safe') || lowerQ.includes('eat')) return responses.safe;
    if (lowerQ.includes('alternative') || lowerQ.includes('instead')) return responses.alternatives;
    if (lowerQ.includes('diabetes') || lowerQ.includes('sugar')) return responses.diabetes;
    if (lowerQ.includes('allergy') || lowerQ.includes('allergic')) return responses.allergies;
    
    return responses.general;
  }

  // Smart ingredient parsing with NLP
  parseIngredients(text) {
    const ingredients = [];
    const allergens = [];
    const additives = [];

    // Common allergen patterns
    const allergenPatterns = [
      'peanut', 'tree nut', 'milk', 'egg', 'soy', 'wheat', 'fish', 'shellfish',
      'sesame', 'mustard', 'celery', 'lupin', 'sulphite'
    ];

    // Common additives
    const additivePatterns = [
      'e\\d{3}', 'artificial', 'preservative', 'color', 'flavour', 'sweetener'
    ];

    const words = text.toLowerCase().split(/[\s,;]+/);
    
    words.forEach(word => {
      allergenPatterns.forEach(allergen => {
        if (word.includes(allergen)) {
          allergens.push(allergen);
        }
      });

      additivePatterns.forEach(additive => {
        if (new RegExp(additive).test(word)) {
          additives.push(word);
        }
      });
    });

    return {
      raw: text,
      allergens: [...new Set(allergens)],
      additives: [...new Set(additives)],
      hasArtificial: additives.length > 0
    };
  }

  // Helper methods
  fuzzyMatch(text, keyword) {
    const t = text.toLowerCase();
    const k = keyword.toLowerCase();
    return t.includes(k) || this.levenshteinDistance(t, k) < 3;
  }

  levenshteinDistance(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  getRiskLevel(score) {
    if (score >= 40) return 'danger';
    if (score >= 15) return 'caution';
    return 'safe';
  }

  calculateConfidence(factors) {
    if (factors.length === 0) return 0.5;
    const criticalCount = factors.filter(f => f.severity === 'critical').length;
    const highCount = factors.filter(f => f.severity === 'high').length;
    return Math.min((criticalCount * 0.3 + highCount * 0.2 + factors.length * 0.1), 1.0);
  }

  suggestAlternatives(product, profile) {
    const alternatives = [];
    const productLower = product.toLowerCase();

    if (productLower.includes('chocolate')) {
      if (profile.diseases?.includes('Diabetes')) {
        alternatives.push('Sugar-free dark chocolate (85% cocoa)');
        alternatives.push('Cacao nibs');
      }
      alternatives.push('Dark chocolate with nuts');
    }

    if (productLower.includes('chips') || productLower.includes('snack')) {
      alternatives.push('Baked vegetable chips');
      alternatives.push('Air-popped popcorn');
      alternatives.push('Roasted chickpeas');
    }

    if (productLower.includes('soda') || productLower.includes('drink')) {
      alternatives.push('Sparkling water with fruit');
      alternatives.push('Herbal tea');
      alternatives.push('Coconut water');
    }

    return alternatives.slice(0, 3);
  }

  getRandomTip(profile) {
    const tips = [
      'Read nutrition labels carefully - focus on serving size first',
      'Choose products with fewer than 5 ingredients when possible',
      'Look for whole grains as the first ingredient',
      'Avoid products with added sugars in the first 3 ingredients',
      'Check for hidden sodium in processed foods',
      'Organic doesn\'t always mean healthier - check the nutrition facts',
      'Compare similar products to find the healthiest option',
      'Watch out for "health halo" marketing terms'
    ];

    if (profile.diseases?.includes('Diabetes')) {
      tips.push('Monitor total carbohydrates, not just sugar content');
      tips.push('Choose foods with a low glycemic index');
    }

    if (profile.diseases?.includes('Hypertension')) {
      tips.push('Aim for less than 1500mg sodium per day');
      tips.push('Fresh foods typically have less sodium than packaged');
    }

    return tips[Math.floor(Math.random() * tips.length)];
  }

  // ML-based pattern recognition (simplified)
  detectPatterns(scanHistory) {
    const patterns = {
      frequentRisks: [],
      safeBrands: [],
      riskTrends: [],
      recommendations: []
    };

    // Analyze scan history for patterns
    if (scanHistory && scanHistory.length > 10) {
      const riskProducts = scanHistory.filter(s => s.risk !== 'safe');
      const riskCategories = {};

      riskProducts.forEach(product => {
        const category = this.categorizeProduct(product.name);
        riskCategories[category] = (riskCategories[category] || 0) + 1;
      });

      // Find most risky categories
      Object.entries(riskCategories).forEach(([category, count]) => {
        if (count > 2) {
          patterns.frequentRisks.push({
            category,
            count,
            recommendation: `Consider avoiding ${category} products`
          });
        }
      });
    }

    return patterns;
  }

  categorizeProduct(name) {
    const categories = {
      'chocolate': ['chocolate', 'cocoa', 'cacao'],
      'snacks': ['chips', 'crackers', 'popcorn', 'pretzels'],
      'beverages': ['drink', 'juice', 'soda', 'tea', 'coffee'],
      'dairy': ['milk', 'cheese', 'yogurt', 'butter'],
      'bakery': ['bread', 'cake', 'cookie', 'biscuit', 'pastry']
    };

    const nameLower = name.toLowerCase();
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(k => nameLower.includes(k))) {
        return category;
      }
    }
    return 'other';
  }
}

// Export singleton instance
export const aiEngine = new AIEngine();
