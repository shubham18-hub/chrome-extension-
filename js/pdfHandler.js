// Using global pdfjsLib from lib/pdf.min.js
if (typeof pdfjsLib === 'undefined') {
  throw new Error("PDF Library not loaded");
}

/**
 * Enhanced health data extraction with better pattern recognition
 * @param {string} text - The text to extract from.
 * @param {object} DEFAULTS - The default keywords to search for.
 * @returns {{diseases: string[], allergies: string[], medications: string[]}}
 */
function extractHealthData(text, DEFAULTS) {
  const result = {
    diseases: [],
    allergies: [],
    medications: []
  };

  const textLower = text.toLowerCase();

  // 1. Enhanced keyword matching with fuzzy matching
  DEFAULTS.diseases.forEach(d => {
    const regex = new RegExp(`\\b${d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(text)) {
      result.diseases.push(d);
    }
  });

  DEFAULTS.allergies.forEach(a => {
    const regex = new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(text)) {
      result.allergies.push(a);
    }
  });

  DEFAULTS.medications.forEach(m => {
    const regex = new RegExp(`\\b${m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(text)) {
      result.medications.push(m);
    }
  });

  // 2. Enhanced section-based extraction
  const lines = text.split('\n');
  let currentSection = '';
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase().trim();
    
    // Identify sections
    if (lineLower.includes('medical history') || lineLower.includes('past history') || 
        lineLower.includes('diagnosis') || lineLower.includes('conditions')) {
      currentSection = 'diseases';
    } else if (lineLower.includes('allerg') || lineLower.includes('adverse reaction')) {
      currentSection = 'allergies';
    } else if (lineLower.includes('medication') || lineLower.includes('prescription') || 
               lineLower.includes('current drugs') || lineLower.includes('treatment')) {
      currentSection = 'medications';
    }

    // Extract from structured patterns
    const processLine = (regex, category) => {
      const match = line.match(regex);
      if (match) {
        const items = match[1].split(/[,;:\n]/).map(s => s.trim()).filter(s => s.length > 2);
        result[category].push(...items);
      }
    };

    // Common medical report patterns
    processLine(/(?:Allergies?|Allergic to|Known allergies?)[:\s]+(.*)/i, 'allergies');
    processLine(/(?:Medications?|Current medications?|Rx|Meds|Prescriptions?)[:\s]+(.*)/i, 'medications');
    processLine(/(?:Conditions?|Diagnosis|Medical history|Past history|Diseases?)[:\s]+(.*)/i, 'diseases');
    processLine(/(?:History of|H\/O)[:\s]+(.*)/i, 'diseases');
    processLine(/(?:Taking|On)[:\s]+(.*?)(?:mg|tablet|capsule|daily|twice)/i, 'medications');

    // Extract from current section context
    if (currentSection && line.trim().length > 3 && !line.includes(':')) {
      const items = line.split(/[,;]/).map(s => s.trim()).filter(s => s.length > 2 && s.length < 50);
      if (items.length > 0) {
        result[currentSection].push(...items);
      }
    }
  });

  // 3. Extract lab values and convert to conditions
  const labPatterns = [
    { pattern: /hba1c[:\s]+(\d+\.?\d*)/i, condition: 'Diabetes', threshold: 6.5 },
    { pattern: /glucose[:\s]+(\d+)/i, condition: 'Diabetes', threshold: 126 },
    { pattern: /bp[:\s]+(\d+)\/(\d+)/i, condition: 'Hypertension', systolic: 140, diastolic: 90 },
    { pattern: /cholesterol[:\s]+(\d+)/i, condition: 'High Cholesterol', threshold: 240 },
    { pattern: /ldl[:\s]+(\d+)/i, condition: 'High Cholesterol', threshold: 160 },
    { pattern: /triglycerides?[:\s]+(\d+)/i, condition: 'High Triglycerides', threshold: 200 }
  ];

  labPatterns.forEach(lab => {
    const match = textLower.match(lab.pattern);
    if (match) {
      const value = parseFloat(match[1]);
      if (lab.threshold && value > lab.threshold) {
        result.diseases.push(lab.condition);
      } else if (lab.systolic && lab.diastolic) {
        const systolic = parseFloat(match[1]);
        const diastolic = parseFloat(match[2]);
        if (systolic > lab.systolic || diastolic > lab.diastolic) {
          result.diseases.push(lab.condition);
        }
      }
    }
  });

  // 4. Clean and deduplicate results
  const cleanItems = (items) => {
    return [...new Set(items)]
      .map(item => item.replace(/[^\w\s-]/g, '').trim())
      .filter(item => item.length > 2 && item.length < 100)
      .filter(item => !item.match(/^\d+$/)) // Remove pure numbers
      .filter(item => !item.match(/^(mg|ml|tablet|capsule|daily|twice|once)$/i)); // Remove dosage terms
  };

  result.diseases = cleanItems(result.diseases);
  result.allergies = cleanItems(result.allergies);
  result.medications = cleanItems(result.medications);

  return result;
}

/**
 * Handles PDF file processing with enhanced extraction.
 * @param {File} file - The PDF file.
 * @param {ProfileManager} profileManager - The state manager instance.
 * @param {function} onComplete - Callback on success/error.
 */
export async function handlePdf(file, profileManager, onComplete) {
  if (file.type !== 'application/pdf') {
    onComplete({ error: "Please upload a PDF file." });
    return;
  }
  
  onComplete({ status: "Parsing PDF..." });

  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument(new Uint8Array(arrayBuffer));
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }

    profileManager.updatePdfText(fullText);
    
    const extracted = extractHealthData(fullText, profileManager.DEFAULTS);
    const addedCount = profileManager.addBatch(extracted);

    // Provide detailed feedback
    const summary = [];
    if (extracted.diseases.length > 0) summary.push(`${extracted.diseases.length} conditions`);
    if (extracted.medications.length > 0) summary.push(`${extracted.medications.length} medications`);
    if (extracted.allergies.length > 0) summary.push(`${extracted.allergies.length} allergies`);

    onComplete({
      success: `Success! Extracted ${summary.join(', ')} from your medical report.`, 
      addedCount,
      details: extracted
    });

  } catch (err) {
    console.error("PDF parsing failed", err);
    onComplete({ error: "Could not read this PDF. Please try a different file or fill data manually." });
  }
}
