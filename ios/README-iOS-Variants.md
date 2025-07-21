# iOS App Variants Setup 📱

This project uses **xcodegen** to maintain clean, automated iOS build variants similar to Android flavors.

## 🚀 Quick Start

```bash
cd ios
./setup.sh
```

This will:
1. Install xcodegen (if needed)
2. Generate Xcode project with all variants
3. Install CocoaPods dependencies

## 🎯 Available Variants

| Scheme | Bundle ID | App Name | Icon Set | Info.plist |
|--------|-----------|----------|----------|------------|
| **ZBD-Production** | `io.zebedee.wallet` | ZBD | AppIcon | Production-Info.plist |
| **ZBD-QA** | `io.zebedee.qa.wallet` | ZBD QA | AppIconQa | Qa-Info.plist |
| **ZBD-Dev** | `io.zebedee.dev.wallet` | ZBD DEV | AppIconDev | Dev-Info.plist |
| **ZBD-Preview** | `io.zebedee.preview.wallet` | ZBD PREVIEW | AppIcon | Preview-Info.plist |

## 🔧 Build Configurations

Each variant has both Debug and Release configurations:
- `Debug-Production` / `Release-Production`
- `Debug-QA` / `Release-QA` 
- `Debug-Dev` / `Release-Dev`
- `Debug-Preview` / `Release-Preview`

## 📁 Project Structure

```
ios/
├── project.yml                 # xcodegen configuration
├── setup.sh                   # Setup script
├── Production-Info.plist      # Production app settings
├── Qa-Info.plist             # QA app settings  
├── Dev-Info.plist            # Dev app settings
├── Preview-Info.plist        # Preview app settings
├── Firebase/                 # Firebase configs per variant
│   ├── Prod/GoogleService-Info.plist
│   ├── Qa/GoogleService-Info.plist
│   ├── Dev/GoogleService-Info.plist
│   └── Preview/GoogleService-Info.plist
└── zbdmobilewallet/
    └── Images.xcassets/
        ├── AppIcon.appiconset/      # Production icons
        ├── AppIconQa.appiconset/    # QA icons  
        └── AppIconDev.appiconset/   # Dev icons
```

## 🏗️ How It Works

- **xcodegen** generates the Xcode project from `project.yml`
- Each variant has its own:
  - Bundle identifier
  - App name
  - App icon set
  - Info.plist file
  - Firebase configuration
- All variants share the same codebase but with different configurations

## 🔄 Making Changes

1. **Edit `project.yml`** for build settings, schemes, or configurations
2. **Run `./setup.sh`** to regenerate the project
3. **Open `zbdmobilewallet.xcworkspace`** in Xcode

## 📱 Building & Running

1. Open `zbdmobilewallet.xcworkspace` in Xcode
2. Select your desired scheme from the dropdown (ZBD-Production, ZBD-QA, etc.)
3. Choose your target device/simulator
4. Build & Run (⌘R)

## 🎨 App Icons

- **Production & Preview**: Standard ZBD logo
- **QA**: ZBD logo with QA badge overlay
- **Dev**: ZBD logo with DEV badge overlay

Icons are stored in separate `.appiconset` folders and automatically selected based on the scheme.

## 🔥 Firebase Integration

Each variant points to its own Firebase project:
- Build phases automatically copy the correct `GoogleService-Info.plist` based on configuration
- This ensures proper analytics, crash reporting, and remote config separation

## ⚙️ Advanced Configuration

To add new variants or modify existing ones:
1. Edit `project.yml`
2. Add corresponding Info.plist file
3. Create app icon set (if different)
4. Add Firebase config (if needed)
5. Run `./setup.sh`

## 🚨 Important Notes

- Never edit the `.xcodeproj` file directly - it's generated automatically
- Always commit `project.yml` changes, not `.xcodeproj` changes
- Use the setup script after pulling changes that modify `project.yml`