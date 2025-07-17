#!/bin/bash

# Enable better script safety
set -euo pipefail

# Define colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No color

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
if [ -z "${BROWSERSTACK_USERNAME:-}" ] || [ -z "${BROWSERSTACK_ACCESS_KEY:-}" ]; then
  echo "Error: BROWSERSTACK_USERNAME or BROWSERSTACK_ACCESS_KEY not set in .env file."
  exit 1
fi

# Step 1: Install dependencies
yarn install
if [ $? -ne 0 ]; then
  echo "Error: Failed to install dependencies."
  exit 1
fi

# Ensure all required packages are installed
yarn add @wdio/json-reporter --dev

# Step 8: Run the tests with the defined configurations and capture results
# CONFIGS=("android.remote.rdc1" "android.remote.rdc2" "android.remote.rdc3")
CONFIGS=("android.remote.rdc2")
results=()  # Store test results for configurations

# Ensure reports directory exists
mkdir -p "./reports/json-results"

for config in "${CONFIGS[@]}"; do
  echo "Running tests with configuration: $config"
  
  # Set CONFIG_NAME environment variable for reporter
  export CONFIG_NAME="${config}"

  # Disable 'exit on error' to prevent script from exiting if tests fail
  set +e
  
  # Run the tests without command-line reporters
  npx wdio configs/${config}.conf.ts
  test_exit_code=$?
  
  # Re-enable 'exit on error'
  set -e
  
  # Store the header for this config
  results+=("")
  results+=("$config:")
  
  # List contents of the reports directory
  echo "Contents of ./reports/json-results/ after running ${config}:"
  ls -l ./reports/json-results/
  
  # Check if JSON report was generated
  report_file="./reports/json-results/wdio-${config}.json"
  if [ ! -f "$report_file" ]; then
    # Try to find any JSON report in the directory
    report_file_found=$(find ./reports/json-results/ -type f -name "wdio-*.json" | head -n 1)
    if [ -z "$report_file_found" ]; then
      results+=("- ${RED}JSON report not found for $config.${NC}")
      continue
    else
      report_file="$report_file_found"
    fi
  fi

  # Parse JSON report
  test_results=$(jq -r '.suites[].tests[] | "\(.name): \(.state)"' "$report_file")
  if [ -z "$test_results" ]; then
    results+=("- ${RED}No tests were found in the report.${NC}")
  else
    while IFS= read -r result; do
      test_name=$(echo "$result" | cut -d':' -f1)
      status=$(echo "$result" | cut -d':' -f2 | xargs)
      if [ "$status" == "passed" ]; then
        results+=("- ${test_name}: ${GREEN}PASSED${NC}")
      else
        results+=("- ${test_name}: ${RED}FAILED${NC}")
      fi
    done <<< "$test_results"
  fi
done

# Step 9: Print the formatted test results with blank lines before each config
echo -e "\n===== Test Results ====="

for result in "${results[@]}"; do
  echo -e "$result"
done

# Step 10: Final status check
if [[ "${results[*]}" =~ "FAILED" ]]; then
  echo -e "\nSome tests failed. Exiting..."
  exit 1
else
  echo -e "\nAll tests passed successfully."
  exit 0
fi
