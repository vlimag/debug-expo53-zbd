// @ts-nocheck
import {
  AUTH_EMAIL_SIGNUP_INPUT,
  AUTH_NAME_SCREEN_INPUT,
  AUTH_NAME_SCREEN_NEXT_BTN,
  AUTH_PASSWORD_SIGNUP_INPUT,
  AUTH_SIGN_UP_WITH_EMAIL_BTN,
  AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN,
  AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN,
  AUTH_VERIFY_EMAIL_INPUT,
  AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN,
  HOME_SCREEN_WRAPPER,
  AUTH_BIRTHDAY_PICKER_WRAPPER,
  AUTH_BDAY_SCREEN_NEXT_BTN,
  AUTH_SIGN_UP_BTN,
  E2E_BYPASS_VERIFY_EMAIL,
  ONBOARDING_EARNING_SCREEN_BTN,
  PUSH_NOTIFICATION_DENY_ID,
  TERMS_AND_CONDITIONS_BTN_ID,
} from '../constants';

export const sharedSignUpFlow = async () => {
  const isAndroid = driver.capabilities.platformName.toLowerCase() === 'android';

  const select = (id) => (isAndroid ? `//*[@content-desc="${id}"]` : `id=${id}`);

  await driver.pause(4000);

  try {
    await $(select(AUTH_SIGN_UP_WITH_EMAIL_BTN)).waitForDisplayed({ timeout: 5000 });
    await $(select(AUTH_SIGN_UP_WITH_EMAIL_BTN)).click();
  } catch (error) {
    console.log('Was initially in sign in screen');
    await $(select(AUTH_SIGN_UP_BTN)).waitForDisplayed({ timeout: 5000 });
    await $(select(AUTH_SIGN_UP_BTN)).click();

    await $(select(AUTH_SIGN_UP_WITH_EMAIL_BTN)).waitForDisplayed({ timeout: 5000 });
    await $(select(AUTH_SIGN_UP_WITH_EMAIL_BTN)).click();
  }

  // Accepting terms and conditions
  try {
    await $(select(TERMS_AND_CONDITIONS_BTN_ID)).waitForDisplayed();
    await $(select(TERMS_AND_CONDITIONS_BTN_ID)).click();
  } catch {
    console.log('EU GO Live not enabled');
  }

  // Filling email and going to next screen
  await $(select(AUTH_EMAIL_SIGNUP_INPUT)).waitForDisplayed();
  await $(select(AUTH_EMAIL_SIGNUP_INPUT)).click();
  // Generate a random number between 100,000,000 and 1,000,000,000
  const randomNumber = Math.floor(Math.random() * (1000000000 - 100000000) + 100000000);
  const email = `vitor+${randomNumber}${E2E_BYPASS_VERIFY_EMAIL}`;
  await $(select(AUTH_EMAIL_SIGNUP_INPUT)).setValue(email);
  // Going to password screen
  await $(select(AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN)).waitForDisplayed();
  await $(select(AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN)).click();

  // Filling password and signing up
  await $(select(AUTH_PASSWORD_SIGNUP_INPUT)).waitForDisplayed();
  await $(select(AUTH_PASSWORD_SIGNUP_INPUT)).click();
  await $(select(AUTH_PASSWORD_SIGNUP_INPUT)).setValue('Zebedee123');
  // Creating account
  await $(select(AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN)).waitForDisplayed();
  await $(select(AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN)).click();

  // Verifying email and going to onboarding
  await $(select(AUTH_VERIFY_EMAIL_INPUT)).waitForDisplayed();
  await $(select(AUTH_VERIFY_EMAIL_INPUT)).click();
  // This code will have response mocked due email patter bypassing validation
  await $(select(AUTH_VERIFY_EMAIL_INPUT)).setValue('0000');
  await driver.pause(2000);
  await $(select(AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN)).waitForDisplayed();
  await $(select(AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN)).click();

  try {
    await $(select(AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN)).waitForDisplayed();
    await $(select(AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN)).click();
  } catch (err) {
    console.log('App had already navigated to next screen');
  }

  // Starting Onboarding

  // Adding name
  await $(select(AUTH_NAME_SCREEN_INPUT)).waitForDisplayed();
  await $(select(AUTH_NAME_SCREEN_INPUT)).click();

  try {
    await $(select(AUTH_NAME_SCREEN_INPUT)).waitForDisplayed();
    await $(select(AUTH_NAME_SCREEN_INPUT)).click();
  } catch (err) {
    console.log('Clicking name input again');
  }

  // This code will have response mocked due email patter bypassing validation
  await $(select(AUTH_NAME_SCREEN_INPUT)).setValue('Test Name');
  await $(select(AUTH_NAME_SCREEN_NEXT_BTN)).waitForDisplayed({ timeout: 3000 });
  await $(select(AUTH_NAME_SCREEN_NEXT_BTN)).click();

  try {
    await $(select(AUTH_NAME_SCREEN_NEXT_BTN)).click();
  } catch (err) {
    console.log('Screen had already navigated');
  }

  // Birthday Screen
  await $(select(AUTH_BIRTHDAY_PICKER_WRAPPER)).waitForDisplayed();

  // Get the location and size of the wrapper to calculate swipe coordinates
  const wrapperElement = await $(select(AUTH_BIRTHDAY_PICKER_WRAPPER));
  const location = await wrapperElement.getLocation();
  const size = await wrapperElement.getSize();

  await $(select(AUTH_BDAY_SCREEN_NEXT_BTN)).waitForDisplayed();
  await $(select(AUTH_BDAY_SCREEN_NEXT_BTN)).click();

  await driver.pause(2000);

  // Start Earning Screen
  await $(select(ONBOARDING_EARNING_SCREEN_BTN)).waitForDisplayed();
  await $(select(ONBOARDING_EARNING_SCREEN_BTN)).click();

  try {
    await $(select(ONBOARDING_EARNING_SCREEN_BTN)).waitForDisplayed();
    await $(select(ONBOARDING_EARNING_SCREEN_BTN)).click();
  } catch (err) {
    console.log('Had already clicked');
  }

  await driver.pause(4000);

  // Push Noticication Prompt
  // Might or might not show
  try {
    await $(select(PUSH_NOTIFICATION_DENY_ID)).waitForDisplayed();
    await $(select(PUSH_NOTIFICATION_DENY_ID)).click();
  } catch (err) {
    console.log('Had already clicked');
  }

  await driver.pause(2000);

  // Checking if we can see home just fine
  await $(select(HOME_SCREEN_WRAPPER)).waitForDisplayed();
};
