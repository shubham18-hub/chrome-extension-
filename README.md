# SnackSense - Smart Health Alerts While You Shop

A powerful Chrome Extension that provides AI-powered ingredient & risk analysis for safer online shopping. SnackSense helps you make informed decisions by analyzing products against your personal health profile.

## 🌟 Features

### Smart Health Protection
- **Comprehensive Health Profile**: Manage 70+ diseases, 80+ medications, and 50+ allergies
- **AI-Powered Analysis**: Intelligent ingredient scanning and risk assessment
- **Real-time Alerts**: Instant safety badges on products while browsing
- **Medical Report Upload**: Extract health data from PDF medical reports automatically

### Risk Assessment System
- 🟢 **Safe**: No detected risks based on your profile
- 🟡 **Caution**: Potential contraindications or interactions
- 🔴 **Danger**: Contains known allergens or harmful substances

### Enhanced PDF Processing
- **Smart Extraction**: Advanced pattern recognition for medical reports
- **Lab Value Analysis**: Automatically detects conditions from test results
- **Multi-format Support**: Works with various medical report formats
- **Detailed Feedback**: Shows exactly what was extracted from your report

### Supported Platforms
- **E-commerce**: Amazon, Flipkart, Walmart, Target
- **Grocery**: BigBasket, Instacart, Kroger
- **Food Delivery**: Swiggy, Zomato
- **Pharmacy**: 1mg, PharmEasy, NetMeds, Apollo247
- **Fashion & Beauty**: Myntra, Nykaa, Ajio

## 🚀 Installation

1. Clone or download this repository
2. Download `pdf.min.js` and `pdf.worker.min.js` (v3+) from [Mozilla PDF.js](https://mozilla.github.io/pdf.js/) and place them in `lib/`
3. Open Chrome and go to `chrome://extensions`
4. Enable **Developer Mode**
5. Click **Load unpacked** and select the `snacksense` folder

## 🧪 Testing

```bash
npm install
npm test
```

Open `test/dummy-pharmacy.html` in Chrome to see the extension in action.

## 🔒 Privacy First

- **Local Storage**: All health data stays on your device
- **No External Servers**: Zero data transmission to third parties
- **Secure Processing**: Client-side analysis only
- **Full Control**: Manage and delete your data anytime

## 📋 Health Data Coverage

### Common Conditions (70+)
- Diabetes (Type 1, Type 2, Gestational)
- Heart Disease & Hypertension
- Kidney & Liver Disease
- Digestive Issues (GERD, IBS, Celiac)
- Mental Health (Depression, Anxiety)
- Autoimmune Conditions
- And many more...

### Medications (80+)
- Diabetes medications (Metformin, Insulin, etc.)
- Blood pressure medications
- Antibiotics and pain relievers
- Mental health medications
- Supplements and vitamins
- Complete drug interaction database

### Allergies (50+)
- Food allergies (nuts, dairy, gluten, etc.)
- Drug allergies (penicillin, sulfa, etc.)
- Environmental allergies
- Chemical sensitivities

## 🎯 How It Works

1. **Setup**: Add your health conditions, medications, and allergies
2. **Upload**: Optionally upload medical reports for automatic data extraction
3. **Shop**: Browse your favorite sites normally
4. **Stay Safe**: Get instant alerts on potentially harmful products

## 🛠️ Technical Details

- **Manifest V3**: Latest Chrome extension standard
- **Modern JavaScript**: ES6+ modules and async/await
- **PDF.js Integration**: Advanced document processing
- **Pattern Recognition**: Smart health data extraction
- **Performance Optimized**: Minimal impact on browsing speed

## 🤝 Contributing

We welcome contributions! Please feel free to submit issues and pull requests.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**SnackSense** - Making online shopping safer, one product at a time. 🛡️
