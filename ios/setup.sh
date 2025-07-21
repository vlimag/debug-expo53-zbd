#!/bin/bash

echo "🔧 Setting up iOS variants..."

# Install xcodegen if not present
if ! command -v xcodegen &> /dev/null; then
    echo "📦 Installing xcodegen..."
    brew install xcodegen
fi

# Generate Xcode project
echo "🏗️  Generating Xcode project with variants..."
cd "$(dirname "$0")"
xcodegen generate

# Install pods
echo "📱 Installing CocoaPods..."
pod install

echo "✅ iOS variant setup complete!"
echo ""
echo "🎯 Available targets:"
echo "  • zbdmobilewallet        (io.zebedee.wallet) - Production"
echo "  • zbdmobilewalletQa      (io.zebedee.qa.wallet) - QA"
echo "  • zbdmobilewalletDev     (io.zebedee.dev.wallet) - Dev" 
echo "  • zbdmobilewalletPreview (io.zebedee.preview.wallet) - Preview"
echo ""
echo "🔧 Available schemes:"
echo "  • ZBD-Production, ZBD-QA, ZBD-Dev, ZBD-Preview"
echo ""
echo "📁 Project Structure (like original):"
echo "  • Configurations: Debug, Release (just 2)"
echo "  • Targets: 4 separate app targets"
echo "  • Each target has different bundle ID, name, icons"
echo ""
echo "📱 Open zbdmobilewallet.xcworkspace in Xcode"
echo "🔄 You should now see 4 targets and Pods-AllZBDWallet!"