#!/bin/bash

# SnackSense Deployment Script
echo "🛡️ SnackSense - Preparing for deployment..."

# Create deployment directory
mkdir -p dist/snacksense

# Copy essential files
echo "📁 Copying extension files..."
cp manifest.json dist/snacksense/
cp *.html dist/snacksense/
cp *.css dist/snacksense/
cp *.js dist/snacksense/
cp -r js/ dist/snacksense/
cp -r lib/ dist/snacksense/
cp -r data/ dist/snacksense/
cp -r icons/ dist/snacksense/

# Copy documentation
cp README.md dist/snacksense/
cp PRIVACY_POLICY.html dist/snacksense/

echo "✅ Files copied to dist/snacksense/"

# Check for PDF.js library
if [ ! -f "lib/pdf.min.js" ]; then
    echo "⚠️  WARNING: lib/pdf.min.js not found!"
    echo "📥 Please download PDF.js from https://mozilla.github.io/pdf.js/"
    echo "   and place pdf.min.js and pdf.worker.min.js in the lib/ folder"
fi

# Validate manifest
echo "🔍 Validating manifest.json..."
if command -v jq &> /dev/null; then
    jq . manifest.json > /dev/null && echo "✅ Manifest is valid JSON"
else
    echo "ℹ️  Install 'jq' to validate JSON files"
fi

# Create zip for Chrome Web Store
if command -v zip &> /dev/null; then
    echo "📦 Creating Chrome Web Store package..."
    cd dist
    zip -r snacksense-extension.zip snacksense/
    cd ..
    echo "✅ Package created: dist/snacksense-extension.zip"
else
    echo "ℹ️  Install 'zip' to create deployment package"
fi

echo ""
echo "🚀 Deployment ready!"
echo "📂 Extension files: dist/snacksense/"
echo "📦 Chrome package: dist/snacksense-extension.zip"
echo ""
echo "Next steps:"
echo "1. Test the extension by loading dist/snacksense/ in Chrome"
echo "2. Upload snacksense-extension.zip to Chrome Web Store"
echo "3. Update store listing with new SnackSense branding"
