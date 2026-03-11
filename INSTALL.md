# SnackSense Installation Guide

## 🚀 Quick Start (3 Steps)

### Step 1: Remove Old Version
1. Open `chrome://extensions/`
2. Find any old SnackSense/HealthGuard extension
3. Click **REMOVE** (important to avoid conflicts!)

### Step 2: Load Extension
1. Enable "Developer mode" (toggle top-right)
2. Click **"Load unpacked"**
3. Select the `healthguard-shopper` folder
4. Extension should appear with no errors

### Step 3: Test Popup
1. Click SnackSense icon in toolbar
2. Popup should open immediately
3. If not, see troubleshooting below

---

## ✅ What You Should See

### Popup Interface
- Dark gradient background (blue/purple)
- "🛡️ SnackSense" header
- Age slider (18-80) that updates in real-time
- Gender dropdown
- Three sections with suggestion chips:
  - 🩺 Medical Conditions (+ Diabetes, + Hypertension, etc.)
  - ⚠️ Allergies (+ Peanuts, + Shellfish, etc.)
  - 💊 Medications (+ Metformin, + Lisinopril, etc.)
- Save/Demo/Clear buttons

### Testing Features

**Age Slider:**
- Move slider → number updates instantly

**Suggestion Chips:**
- Click "+ Diabetes" → Green chip appears above
- Click "+ Peanuts" → Green chip appears above
- Click "×" on chip → Removes item

**Custom Input:**
- Type "High Cholesterol" in any field
- Press Enter → Adds as green chip

**Buttons:**
- 💾 Save → Shows success toast
- 🎯 Demo → Loads sample profile
- 🗑️ Clear → Clears all data

---

## 🔧 Troubleshooting

### ❌ Popup Doesn't Open

**Fix 1: Complete Reload**
```
1. Go to chrome://extensions/
2. Find SnackSense
3. Click refresh icon (🔄)
4. Click extension icon again
```

**Fix 2: Check for Errors**
```
1. Go to chrome://extensions/
2. Look for red "Errors" button under SnackSense
3. If present, click it to see error details
4. Common errors:
   - "Manifest file missing" → Check manifest.json exists
   - "Could not load icon" → Check icons/1.png exists
   - CSP violation → All scripts must be external
```

**Fix 3: Inspect Popup**
```
1. Right-click extension icon
2. Select "Inspect popup"
3. Check Console tab for JavaScript errors
4. Look for:
   - "Failed to fetch" → Module loading issue
   - "Cannot read property" → JavaScript error
   - Red error messages → Note and fix
```

**Fix 4: Fresh Install**
```
1. Remove extension completely
2. Close ALL Chrome windows
3. Reopen Chrome
4. Load extension again
5. Test immediately
```

### ❌ Age Slider Not Working

- Reload extension (🔄 button)
- Check popup inspector console for errors
- Try Demo button to verify functionality

### ❌ Suggestion Chips Not Working

- Open popup inspector (right-click icon → Inspect popup)
- Click a chip and watch Console for errors
- Verify popup.js loaded correctly

### ❌ Content Script Not Working

**On Shopping Site:**
1. Open DevTools (F12)
2. Look for: "HealthGuard Shopper: Content script loaded"
3. If missing:
   - Reload extension
   - Refresh shopping page
   - Check manifest.json matches

**Supported Sites:**
- amazon.com, amazon.in
- flipkart.com
- walmart.com, target.com
- 1mg.com, pharmeasy.in

---

## 📁 File Structure Check

Verify these files exist:
```
healthguard-shopper/
├── manifest.json          ← Main config (v2.0.1)
├── popup.html            ← Popup UI
├── popup.js              ← Popup logic
├── background.js         ← Service worker
├── content.js            ← Page scanner (ES6 module)
├── content.css           ← Badge styles
├── icons/
│   └── 1.png            ← Extension icon (128x128)
├── js/
│   └── analyzer.js      ← Product analyzer
├── lib/
│   ├── perfOptimizer.js ← Performance utils
│   └── riskRules.js     ← Risk rules
└── data/
    ├── diseases.json    ← 70+ conditions
    ├── allergies.json   ← 50+ allergens
    ├── medications.json ← 80+ medications
    ├── disease_triggers.json
    └── drug_interactions.json
```

---

## 🧪 Testing on Shopping Sites

### Setup Profile
1. Click extension icon
2. Add: Diabetes, Peanuts, Metformin
3. Click Save

### Visit Shopping Site
1. Go to amazon.com or flipkart.com
2. Search "chocolate" or "peanut butter"
3. Look for colored badges on products:
   - ✔ (green) = Safe
   - ⚠ (yellow) = Caution
   - ⛔ (red) = Danger
4. Click badge to see health alert tooltip
5. Extension icon should show risk count

---

## 🐛 Advanced Debugging

### Check Storage
```javascript
// In popup inspector console:
chrome.storage.local.get(null, (data) => console.log(data));
```

### Clear Storage
```javascript
// In popup inspector console:
chrome.storage.local.clear();
```

### Test Content Script
```javascript
// On shopping site console:
console.log('SnackSense test');
```

### Common Error Messages

**"Manifest file is missing or unreadable"**
- Fix: Validate manifest.json syntax (no trailing commas)

**"Could not load icon 'icons/1.png'"**
- Fix: Verify icons/1.png exists and is valid PNG

**"Service worker registration failed"**
- Fix: Check background.js for syntax errors

**"Failed to fetch chrome-extension://..."**
- Fix: Check web_accessible_resources in manifest.json

**CSP violation errors**
- Fix: Remove all inline scripts from HTML
- Fix: Remove inline event handlers (onclick="...")

---

## 💡 Tips

- **Pin Extension**: Click puzzle icon → Pin SnackSense for easy access
- **Incognito Mode**: Enable "Allow in incognito" in extension settings
- **Updates**: After code changes, always click refresh (🔄) button
- **Multiple Profiles**: Use Demo button to quickly test different scenarios

---

## 📊 Version Info

- **Version**: 2.0.1
- **Manifest**: V3
- **Chrome**: 88+ required
- **Module Type**: ES6
- **Storage**: Local only (privacy-first)

---

## ❓ Still Not Working?

1. Check Chrome version (needs 88+)
2. Try Incognito mode
3. Disable other extensions temporarily
4. Check antivirus isn't blocking
5. Verify folder path has no special characters
6. Try different Chrome profile

---

## 🎯 Success Checklist

- [ ] Extension loads without errors
- [ ] Popup opens when clicking icon
- [ ] Age slider updates number in real-time
- [ ] Suggestion chips add green chips
- [ ] Custom input works with Enter key
- [ ] Save button shows success toast
- [ ] Demo button loads sample data
- [ ] Clear button removes all data
- [ ] Badges appear on shopping sites
- [ ] Tooltips show health alerts

**All checked? You're ready to shop safely! 🛡️**
