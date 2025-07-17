npx envinfo -y

## Getting env variables
ENV_FILE="../.env"  # Adjust the path to your .env file as needed
if [ -f "$ENV_FILE" ]; then
  set -o allexport
  source "$ENV_FILE"
  set +o allexport
  echo "Environment variables loaded from .env file."
else
  echo "Error: .env file not found at $ENV_FILE!"
  exit 1
fi

# Check if variables are set
if [ -z "$BROWSERSTACK_USERNAME" ] || [ -z "$BROWSERSTACK_ACCESS_KEY" ]; then
  echo "Error: BROWSERSTACK_USERNAME or BROWSERSTACK_ACCESS_KEY not set in .env file."
  exit 1
fi

# Step 2: Ensure the APK exists and upload to BrowserStack
APK_PATH="../android/app/build/outputs/apk/qa/release/app-qa-release.apk"
if [ -f "$APK_PATH" ]; then
  echo "APK found: $APK_PATH"
  export APP_UPLOAD_RESPONSE=$(curl -u "$BROWSERSTACK_USERNAME:$BROWSERSTACK_ACCESS_KEY" \
    -X POST "https://api-cloud.browserstack.com/app-automate/upload" \
    -F "file=@$APK_PATH")
  echo "Upload response: $APP_UPLOAD_RESPONSE"
else
  echo "Error: APK file not found at $APK_PATH!"
  exit 1
fi

# Step 3: Extract the app_url from the BrowserStack upload response
export APP_URL=$(echo $APP_UPLOAD_RESPONSE | jq -r '.app_url')
if [ -z "$APP_URL" ]; then
  echo "Error: Failed to get app_url from BrowserStack upload response."
  exit 1
fi
echo "App URL: $APP_URL"

# Step 4: Update the base-config.ts file with the app_url
BASE_CONFIG_FILE="./configs/base-config.ts"
if [ -f "$BASE_CONFIG_FILE" ]; then
  sed -i -e "s|app: '.*',|app: '$APP_URL',|" "$BASE_CONFIG_FILE"
  echo "Updated $BASE_CONFIG_FILE with app_url"
else
  echo "Error: Configuration file not found at $BASE_CONFIG_FILE!"
  exit 1
fi