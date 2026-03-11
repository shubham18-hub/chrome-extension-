
// Mock logic from content.js for testing purposes
function analyzeProduct(text, profile) {
  const textLower = text.toLowerCase();
  const details = {
    allergies: [],
    diseases: [],
    medications: [],
    others: []
  };
  let level = 'safe'; // green

  // --- 1. Check Allergies (Danger) ---
  if (profile.allergies && profile.allergies.length) {
    for (const allergy of profile.allergies) {
      const regex = new RegExp(allergy.length < 4 ? `\\b${allergy}\\b` : allergy, 'i');
      
      if (regex.test(textLower)) {
        level = 'danger';
        details.allergies.push({
          allergy: allergy,
          msg: `Contains allergen: ${allergy}`
        });
      }
    }
  }

  // --- 2. Check Disease Contraindications (Caution) ---
  if (profile.diseases && profile.diseases.length) {
    const diseaseMap = {
      'diabetes': [
        'sugar', 'sucrose', 'glucose', 'fructose', 'syrup', 'honey', 'candy', 'chocolate', 
        'sweet', 'cake', 'cookie', 'juice', 'soda', 'dextrose', 'maltodextrin', 'jam', 'jelly',
        'sugary', 'sweetened', 'sweetener'
      ],
      'hypertension': [
        'salt', 'sodium', 'salty', 'pickle', 'sauce', 'chips', 'processed', 'canned', 
        'bacon', 'sausage', 'salami', 'msg', 'soy sauce', 'stock', 'broth', 'salted'
      ],
      'asthma': [
        'sulfite', 'preservative', 'wine', 'dried fruit', 'pickle', 'shrimp' 
      ],
      'thyroid': [
        'soy', 'tofu', 'edamame', 'cruciferous', 'broccoli', 'cauliflower', 'cabbage', 'kale' 
      ],
      'gerd': [
        'spicy', 'chili', 'pepper', 'acid', 'citrus', 'lemon', 'orange', 'tomato', 
        'mint', 'peppermint', 'chocolate', 'caffeine', 'coffee', 'tea', 'alcohol', 'fatty', 'fried'
      ],
      'arthritis': [
        'sugar', 'processed', 'fried', 'red meat', 'gluten', 'alcohol' 
      ],
      'kidney disease': [
        'salt', 'sodium', 'potassium', 'banana', 'avocado', 'spinach', 'dairy', 'protein', 'meat'
      ]
    };

    for (const disease of profile.diseases) {
      const triggers = diseaseMap[disease.toLowerCase()];
      if (triggers) {
        for (const trigger of triggers) {
          const regex = new RegExp(`\\b${trigger}\\b`, 'i');
          if (regex.test(textLower)) {
            if (level !== 'danger') level = 'caution';
            details.diseases.push({
              disease: disease,
              trigger: trigger,
              msg: `May affect ${disease} (contains '${trigger}')`
            });
            break; 
          }
        }
      }
    }
  }

  // --- 3. Check Drug-Food Interactions (Caution/Danger) ---
  if (profile.medications && profile.medications.length) {
    const drugMap = {
      'statin': ['grapefruit', 'pomelo'],
      'atorvastatin': ['grapefruit', 'pomelo'],
      'simvastatin': ['grapefruit', 'pomelo'],
      'warfarin': ['spinach', 'kale', 'broccoli', 'cabbage', 'greens', 'cranberry', 'garlic', 'ginger'], 
      'blood thinner': ['spinach', 'kale', 'greens', 'garlic'],
      'metformin': ['alcohol', 'wine', 'beer'],
      'antibiotic': ['milk', 'yogurt', 'cheese', 'calcium', 'dairy'],
      'tetracycline': ['milk', 'yogurt', 'cheese', 'calcium', 'dairy'],
      'levothyroxine': ['soy', 'tofu', 'walnut', 'fiber', 'calcium', 'milk'],
      'thyroid': ['soy', 'tofu', 'walnut'],
      'maoi': ['cheese', 'aged', 'cured', 'wine', 'beer', 'soy sauce', 'salami'],
      'antidepressant': ['alcohol']
    };

    for (const med of profile.medications) {
      const medLower = med.toLowerCase();
      let foundTriggers = [];
      
      Object.keys(drugMap).forEach(key => {
        if (medLower.includes(key)) {
          foundTriggers = [...foundTriggers, ...drugMap[key]];
        }
      });

      if (foundTriggers.length > 0) {
        for (const trigger of foundTriggers) {
           const regex = new RegExp(`\\b${trigger}\\b`, 'i');
           if (regex.test(textLower)) {
             if (level !== 'danger') level = 'caution';
             details.medications.push({
               medication: med,
               trigger: trigger,
               msg: `Interaction risk with ${med} (contains '${trigger}')`
             });
             break;
           }
        }
      }
    }
  }

  if (level === 'safe') {
    details.others.push("No immediate risks detected based on your profile.");
  }

  return { risk: level, details };
}

// --- Run Tests ---
const tests = [
  {
    name: "Diabetes + Chocolate Cake",
    profile: { diseases: ["Diabetes"] },
    product: "Chocolate Cake",
    expectLevel: "caution",
    expectDetail: "chocolate" // Updated expectation
  },
  {
    name: "Hypertension + Salted Peanuts",
    profile: { diseases: ["Hypertension"] },
    product: "Salted Peanuts",
    expectLevel: "caution",
    expectDetail: "salted" // Updated expectation, requires 'salted' in map
  },
  {
    name: "Atorvastatin + Grapefruit",
    profile: { medications: ["Atorvastatin"] },
    product: "Fresh Grapefruit Juice",
    expectLevel: "caution",
    expectDetail: "grapefruit"
  },
  {
    name: "Warfarin + Spinach",
    profile: { medications: ["Warfarin"] },
    product: "Fresh Spinach",
    expectLevel: "caution",
    expectDetail: "spinach"
  },
  {
    name: "Allergy Peanut + Peanut Butter",
    profile: { allergies: ["Peanut"] },
    product: "Peanut Butter",
    expectLevel: "danger",
    expectDetail: "Peanut"
  },
  {
    name: "Safe Product",
    profile: { diseases: ["Diabetes"] },
    product: "Water",
    expectLevel: "safe",
    expectDetail: "No immediate risks"
  },
  {
    name: "Word Boundary Check (Steam vs Tea)",
    profile: { diseases: ["GERD"] }, // GERD hates tea
    product: "Steam Engine",
    expectLevel: "safe", // Should NOT trigger tea
    expectDetail: "No immediate risks"
  }
];

console.log("Running Logic Tests...\n");
let passed = 0;
tests.forEach(test => {
  const result = analyzeProduct(test.product, test.profile);
  const isLevelMatch = result.risk === test.expectLevel;
  
  // Check if any message contains the expected detail
  let isDetailMatch = false;
  const allMsgs = [
    ...result.details.allergies.map(a => a.msg),
    ...result.details.diseases.map(d => d.msg),
    ...result.details.medications.map(m => m.msg),
    ...result.details.others
  ].join(' ').toLowerCase();

  if (allMsgs.includes(test.expectDetail.toLowerCase())) isDetailMatch = true;

  if (isLevelMatch && isDetailMatch) {
    console.log(`✅ PASS: ${test.name}`);
    passed++;
  } else {
    console.log(`❌ FAIL: ${test.name}`);
    console.log(`   Expected Level: ${test.expectLevel}, Got: ${result.risk}`);
    console.log(`   Expected Detail: ${test.expectDetail}`);
    console.log(`   Got Details: ${JSON.stringify(result.details)}`);
  }
});

console.log(`\n${passed}/${tests.length} Tests Passed.`);
