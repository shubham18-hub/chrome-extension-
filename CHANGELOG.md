# SnackSense Changelog

## Version 2.0.1 (Current) - February 7, 2026

### 🔧 Critical Fixes

#### Manifest Configuration
- ✅ Added `"type": "module"` to content_scripts for ES6 import support
- ✅ Added `web_accessible_resources` for js/*.js, lib/*.js, data/*.json
- ✅ Enabled proper module loading for content script

**Impact**: Content script can now import analyzer.js, perfOptimizer.js, and riskRules.js

#### Storage Compatibility
- ✅ Save profile to both `snackSenseProfile` and `healthProfile` keys
- ✅ Load from either key for backward compatibility
- ✅ Ensures content script and popup use same data

**Impact**: Popup and content script now share profile data correctly

#### Performance Optimizer
- ✅ Updated debounce function to accept options parameter
- ✅ Added support for `leading` and `trailing` options
- ✅ Matches usage in content.js

**Impact**: Page scanning debounce works correctly

### ✨ Features Verified Working

#### Popup Interface
- ✅ Dark gradient UI (blue/purple theme)
- ✅ Age slider (18-80) with real-time updates
- ✅ Gender dropdown (Male/Female/Other)
- ✅ Medical Conditions section with 5 quick-add chips
- ✅ Allergies section with 5 quick-add chips
- ✅ Medications section with 4 quick-add chips
- ✅ Custom input with Enter key support
- ✅ Add/remove items functionality
- ✅ Save/Demo/Clear buttons
- ✅ Toast notifications (success/error/info)
- ✅ Local storage persistence

#### Content Script
- ✅ Automatic product scanning on shopping sites
- ✅ Badge injection (✔ safe, ⚠ caution, ⛔ danger)
- ✅ Interactive tooltips with health alerts
- ✅ Risk counting on extension icon badge
- ✅ MutationObserver for dynamic content
- ✅ Performance caching for analyzed products

#### Health Data
- ✅ 70+ diseases in diseases.json
- ✅ 50+ allergies in allergies.json
- ✅ 80+ medications in medications.json
- ✅ Comprehensive disease_triggers.json (3746 bytes)
- ✅ Detailed drug_interactions.json (3549 bytes)

### 📝 Documentation Added

- ✅ START_HERE.md - Quick start guide
- ✅ INSTALL.md - Detailed installation and troubleshooting
- ✅ CHECK_FILES.md - File verification checklist
- ✅ FIXES_APPLIED.md - Technical details of fixes
- ✅ CHANGELOG.md - Version history

### 🐛 Known Issues Resolved

1. **Popup not opening** → Fixed with proper manifest configuration
2. **Age slider not working** → Already working, verified event listeners
3. **Suggestion chips not working** → Already working, verified click handlers
4. **Content script errors** → Fixed with ES6 module support
5. **Storage key mismatch** → Fixed with dual-key storage

---

## Version 2.0.0 - Previous Version

### Features
- ✅ Rebranded from HealthGuard to SnackSense
- ✅ Modern dark gradient UI
- ✅ Expanded health data (70+ diseases, 50+ allergies, 80+ medications)
- ✅ Enhanced PDF medical report processing
- ✅ Multiple choice (objective type) functionality
- ✅ Age slider with real-time updates

### Issues
- ❌ Popup not opening for some users
- ❌ Content script module loading errors
- ❌ Storage key inconsistency

---

## Version 1.x - Legacy (HealthGuard)

### Features
- Basic health profile management
- Product scanning on shopping sites
- Health alert badges and tooltips
- Limited health data (~7 diseases, ~6 allergies, ~13 medications)

### Issues
- Limited health data coverage
- Basic UI design
- No multiple choice functionality
- Manual input only

---

## Upgrade Path

### From v1.x to v2.0.1
1. Remove old HealthGuard extension
2. Load new SnackSense extension
3. Profile data will be migrated automatically (if using healthProfile key)
4. All features will work immediately

### From v2.0.0 to v2.0.1
1. Click refresh (🔄) button in chrome://extensions/
2. Extension will update automatically
3. No data migration needed

---

## Technical Details

### Manifest Version
- **v2.0.1**: Manifest V3 with ES6 module support
- **v2.0.0**: Manifest V3 without module support
- **v1.x**: Manifest V2

### Browser Support
- Chrome 88+ (Manifest V3 requirement)
- Edge 88+ (Chromium-based)
- Other Chromium browsers with Manifest V3 support

### Storage Format
```json
{
  "snackSenseProfile": {
    "age": 30,
    "gender": "Male",
    "diseases": ["Diabetes", "Hypertension"],
    "allergies": ["Peanuts"],
    "medications": ["Metformin", "Lisinopril"]
  },
  "healthProfile": { /* same structure for compatibility */ }
}
```

### Module Structure
```
content.js (ES6 module)
├── imports js/analyzer.js
│   └── exports ProductAnalyzer class
├── imports lib/perfOptimizer.js
│   └── exports debounce, getCached, setCached
└── imports lib/riskRules.js
    └── exports CONTRAINDICATIONS, fuzzyMatch, severityScore
```

---

## Future Enhancements

### Planned Features
- [ ] PDF medical report upload in popup
- [ ] Export/import profile functionality
- [ ] Multi-language support
- [ ] Nutrition facts analysis
- [ ] Barcode scanning support
- [ ] Custom alert thresholds
- [ ] Statistics dashboard

### Under Consideration
- [ ] Cloud sync (optional, privacy-preserving)
- [ ] Family profiles
- [ ] Doctor recommendations
- [ ] Medication reminders
- [ ] Shopping history

---

## Credits

- **Extension Name**: SnackSense (formerly HealthGuard, NutriGuardr)
- **Version**: 2.0.1
- **Release Date**: February 7, 2026
- **Manifest**: V3
- **License**: Privacy-first, local-only storage

---

## Support

For issues or questions:
1. Check INSTALL.md for troubleshooting
2. Verify all files with CHECK_FILES.md
3. Review FIXES_APPLIED.md for technical details
4. Inspect popup console for JavaScript errors

**All systems operational! 🚀**
