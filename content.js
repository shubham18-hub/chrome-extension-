// content.js - No ES6 imports version
(async () => {
  console.log("SnackSense: Content script loaded");

  let userProfile = null;
  let diseaseMap = {};
  let drugMap = {};

  // --- Initialization ---
  try {
    // 1. Inject Stylesheet
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = chrome.runtime.getURL('content.css');
    (document.head || document.documentElement).appendChild(link);
    
    // 2. Load Profile
    const profileRes = await chrome.storage.local.get(['snackSenseProfile', 'healthProfile']);
    userProfile = profileRes.snackSenseProfile || profileRes.healthProfile || {};
    
    // 3. Load Data Files
    const [diseaseData, drugData] = await Promise.all([
      fetch(chrome.runtime.getURL('data/disease_triggers.json')).then(r => r.json()),
      fetch(chrome.runtime.getURL('data/drug_interactions.json')).then(r => r.json())
    ]);
    diseaseMap = diseaseData;
    drugMap = drugData;

    console.log("SnackSense: Profile and data loaded.", userProfile);
    
    // 4. Initial Scan
    setTimeout(scanPage, 500);

    // 5. Set up Observer
    const target = document.querySelector('#search, #mainResults, .search-results, .product-list, .nm-product-grid, ._1YokD2') || document.body;
    const observer = new MutationObserver(debounce(scanPage, 300));
    observer.observe(target, { childList: true, subtree: true });
    window.addEventListener('beforeunload', () => observer.disconnect(), { once: true });

  } catch (e) {
    console.error("SnackSense: Failed to initialize.", e);
  }
  
  // --- Helper Functions ---
  function debounce(fn, delay) {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function isConsumable(text) {
    const hostname = window.location.hostname;
    if (hostname.includes('1mg') || hostname.includes('pharmeasy') || hostname.includes('netmeds') || hostname.includes('apollo')) {
      return true;
    }
    const keywords = ['Tablet', 'Capsule', 'Syrup', 'Cream', 'Gel', 'Oil', 'Powder', 'Supplement', 'Vitamin', 'Protein', 'Tea', 'Coffee', 'Drink', 'Food', 'Snack', 'Chocolate', 'Biscuit', 'Cookie', 'Juice', 'Shampoo', 'Lotion', 'Soap', 'Wash', 'Toothpaste', 'Medicine', 'Nut', 'Peanut', 'Masala', 'Pack', 'Bottle', 'Jar', 'Can', 'Box', 'Fresh', 'Organic', 'Natural', 'Butter', 'Sauce', 'Spice', 'Rice', 'Flour', 'Sugar', 'Salt', 'Milk', 'Dairy', 'Cheese', 'Paneer', 'Treat', 'Candy', 'Sweet', 'Jam', 'Jelly', 'Wafer', 'Cake', 'Pastry'];
    return keywords.some(k => text.toLowerCase().includes(k.toLowerCase()));
  }

  function analyzeProduct(text) {
    const textLower = text.toLowerCase();
    const details = {
      allergies: [],
      diseases: [],
      medications: []
    };
    let level = 'safe';

    // Check Allergies (HIGHEST PRIORITY)
    if (userProfile.allergies?.length) {
      for (const allergy of userProfile.allergies) {
        const regex = new RegExp(allergy.length < 4 ? `\\b${allergy}\\b` : allergy, 'i');
        if (regex.test(textLower)) {
          level = 'danger';
          details.allergies.push({ allergy, msg: `Contains allergen: ${allergy}` });
        }
      }
    }

    // Enhanced Disease Contraindications with better keyword matching
    if (userProfile.diseases?.length) {
      for (const disease of userProfile.diseases) {
        const diseaseLower = disease.toLowerCase();
        
        // Check disease_triggers.json
        const triggers = diseaseMap[diseaseLower];
        if (triggers) {
          for (const trigger of triggers) {
            const regex = new RegExp(`\\b${trigger}\\b`, 'i');
            if (regex.test(textLower)) {
              if (level !== 'danger') level = 'caution';
              details.diseases.push({ disease, trigger, msg: `May affect ${disease} (contains '${trigger}')` });
              break;
            }
          }
        }
        
        // Additional smart detection for common products
        const smartDetection = {
          'diabetes': [
            { keywords: ['sugar', 'brown sugar', 'white sugar', 'cane sugar', 'granulated'], msg: 'High sugar content - dangerous for diabetes' },
            { keywords: ['biscuit', 'cookie', 'cake', 'pastry', 'candy', 'sweet', 'treat', 'jam', 'jelly', 'wafer'], msg: 'High sugar content - not recommended for diabetes' },
            { keywords: ['chocolate', 'cocoa'], msg: 'Contains sugar - monitor blood glucose' },
            { keywords: ['juice', 'soda', 'cola', 'drink'], msg: 'High sugar beverage - avoid' },
            { keywords: ['syrup', 'honey', 'molasses', 'jaggery'], msg: 'Pure sugar - dangerous for diabetes' }
          ],
          'hypertension': [
            { keywords: ['chips', 'namkeen', 'salty', 'salted', 'pickled'], msg: 'High sodium - may raise blood pressure' },
            { keywords: ['instant', 'noodles', 'ramen'], msg: 'Very high sodium content' },
            { keywords: ['processed', 'cured', 'smoked'], msg: 'High sodium processed food' }
          ],
          'heart disease': [
            { keywords: ['fried', 'deep fried', 'crispy'], msg: 'High in unhealthy fats' },
            { keywords: ['butter', 'ghee', 'cream'], msg: 'High saturated fat content' }
          ],
          'kidney disease': [
            { keywords: ['protein', 'meat', 'fish'], msg: 'High protein - consult doctor' },
            { keywords: ['banana', 'orange', 'tomato'], msg: 'High potassium content' }
          ]
        };
        
        if (smartDetection[diseaseLower]) {
          for (const detection of smartDetection[diseaseLower]) {
            if (detection.keywords.some(kw => textLower.includes(kw))) {
              if (level !== 'danger') level = 'caution';
              details.diseases.push({ 
                disease, 
                trigger: detection.keywords.find(kw => textLower.includes(kw)), 
                msg: detection.msg 
              });
              break;
            }
          }
        }
      }
    }

    // Check Drug-Food Interactions
    if (userProfile.medications?.length) {
      for (const med of userProfile.medications) {
        const medLower = med.toLowerCase();
        let foundTriggers = [];
        Object.keys(drugMap).forEach(key => {
          if (medLower.includes(key)) {
            foundTriggers.push(...drugMap[key]);
          }
        });

        if (foundTriggers.length > 0) {
          for (const trigger of foundTriggers) {
            const regex = new RegExp(`\\b${trigger}\\b`, 'i');
            if (regex.test(textLower)) {
              if (level !== 'danger') level = 'caution';
              details.medications.push({ medication: med, trigger, msg: `Interaction risk with ${med} (contains '${trigger}')` });
              break;
            }
          }
        }
      }
    }

    return { risk: level, details };
  }
  
  // --- Core Functions ---
  function scanPage() {
    if (!userProfile || Object.keys(userProfile).length === 0) return;

    const selectors = [
      '.s-result-item h2 span', '#productTitle', '.s1Q9rs', '._4rR01T', '.product-card-name',
      '.ProductCard__name', '.product-title', '[class*="product-name"]', '[class*="ProductTitle"]',
      'a > h2', 'a > h3'
    ];
    
    const elements = document.querySelectorAll(selectors.join(', '));
    let riskCount = 0;

    elements.forEach(el => {
      if (el.hasAttribute('data-snacksense-scanned') || el.offsetParent === null) return;
      
      const text = el.innerText.trim();
      el.setAttribute('data-snacksense-scanned', 'true');

      if (text.length < 3 || !isConsumable(text)) return;

      const analysis = analyzeProduct(text);
      
      if (analysis.risk !== 'safe') riskCount++;
      
      injectBadge(el, analysis);
    });

    try {
      chrome.runtime.sendMessage({ type: 'HG_RISK_COUNT', count: riskCount });
    } catch (e) { /* Extension context may be invalidated */ }
  }

  function injectBadge(targetEl, analysis) {
    if (targetEl.parentNode.querySelector('.healthguard-badge')) return;

    const badge = document.createElement('span');
    badge.className = 'healthguard-badge';
    badge.dataset.risk = analysis.risk;
    
    let icon = '✔';
    if (analysis.risk === 'caution') icon = '⚠';
    else if (analysis.risk === 'danger') icon = '⛔';
    badge.textContent = icon;
    
    const tooltip = createTooltip(analysis);
    badge.appendChild(tooltip);

    badge.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isVisible = tooltip.classList.toggle('hg-visible');
      if (isVisible) {
        document.querySelectorAll('.healthguard-tooltip.hg-visible').forEach(t => {
          if (t !== tooltip) t.classList.remove('hg-visible');
        });
      }
    };
    
    targetEl.parentNode.insertBefore(badge, targetEl.nextSibling);
  }
  
  function createTooltip(analysis) {
    const tooltip = document.createElement('div');
    tooltip.className = 'healthguard-tooltip';

    // Header
    const header = document.createElement('div');
    header.className = 'hg-tooltip-header';
    header.innerHTML = `<div class="title">🛡️ SnackSense Alert</div><span class="hg-close">&times;</span>`;
    header.querySelector('.hg-close').onclick = (e) => {
      e.stopPropagation();
      tooltip.classList.remove('hg-visible');
    };
    tooltip.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'hg-tooltip-body';
    const createRow = (type, icon, text) => {
      const row = document.createElement('div');
      row.className = `hg-tooltip-row ${type}-risk`;
      row.innerHTML = `<span class="icon">${icon}</span><span class="text">${text}</span>`;
      return row;
    };

    analysis.details.allergies.forEach(i => body.appendChild(createRow('allergy', '❗', `<strong>Allergy risk:</strong> ${i.allergy}`)));
    analysis.details.diseases.forEach(i => body.appendChild(createRow('disease', '⚠️', `<strong>${i.disease} concern:</strong> ${i.msg}`)));
    analysis.details.medications.forEach(i => body.appendChild(createRow('medication', '💊', `<strong>Interaction:</strong> ${i.msg}`)));
    if (analysis.risk === 'safe') {
      body.appendChild(createRow('safe', '✅', '<strong>Safe to consume</strong> based on your profile.'));
    }
    tooltip.appendChild(body);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'hg-tooltip-footer';
    footer.innerHTML = `<span>💡</span><span>Review product details or consult a doctor.</span>`;
    tooltip.appendChild(footer);

    return tooltip;
  }

  // Close tooltips when clicking outside
  document.addEventListener('click', (e) => {
    const visibleTooltips = document.querySelectorAll('.healthguard-tooltip.hg-visible');
    visibleTooltips.forEach(tooltip => {
      if (!tooltip.parentElement.contains(e.target)) {
        tooltip.classList.remove('hg-visible');
      }
    });
  });

})();
