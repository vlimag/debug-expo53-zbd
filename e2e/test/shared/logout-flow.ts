// @ts-nocheck

import { AUTH_SIGN_UP_BTN, NAVBAR_WRAPPER_OPEN_PROFILE, SIGN_OUT_BTN_ID } from '../constants';

export const sharedSignOutFlow = async () => {
  const isAndroid = driver.capabilities.platformName.toLowerCase() === 'android';

  const select = (id) => (isAndroid ? `//*[@content-desc="${id}"]` : `id=${id}`);

  // Helper function to select elements by text
  const selectByText = (text) =>
    isAndroid ? `android=new UiSelector().text("${text}")` : `-ios predicate string:label == "${text}"`;

  // Logout User
  // Step 1: Click on the navigation drawer to open it
  await $(select(NAVBAR_WRAPPER_OPEN_PROFILE)).waitForDisplayed();
  await $(select(NAVBAR_WRAPPER_OPEN_PROFILE)).click();

  // Step 2: Click on the sign-out button
  await $(select(SIGN_OUT_BTN_ID)).waitForDisplayed();
  await $(select(SIGN_OUT_BTN_ID)).click();

  try {
    await $(select(SIGN_OUT_BTN_ID)).waitForDisplayed();
    await $(select(SIGN_OUT_BTN_ID)).click();
  } catch (err) {
    console.log('Sign out button not found, already logged out');
  }

  // Step 3: Handle the alert and click "YES, LOG ME OUT"
  // Wait for the alert to appear
  await driver.pause(1000);

  const confirmButton = await $(selectByText('YES, LOG ME OUT'));
  await confirmButton.waitForDisplayed();
  await confirmButton.click();

  // Step 4: Verify that the user is logged out by checking for the sign-up button
  await $(select(AUTH_SIGN_UP_BTN)).waitForDisplayed();
};
