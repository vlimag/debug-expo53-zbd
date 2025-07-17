# Step 1: Install dependencies
yarn install

# Step 2: Build the APK
cd ../android
E2E=true chmod +x gradlew && ./gradlew --no-daemon assembleQaRelease