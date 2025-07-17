// @ts-nocheck
import {
  AUTH_BTN_SUBMIT_FORM,
  AUTH_EMAIL_LOGIN_BTN,
  AUTH_EMAIL_LOGIN_BTN_2,
  AUTH_INPUT_EMAIL,
  AUTH_INPUT_PASSWORD,
  GO_TO_LOGIN_SCREEN_ID,
  HOME_SCREEN_WRAPPER,
} from '../constants';

export const sharedLoginFlow = async () => {
  const isAndroid = driver.capabilities.platformName.toLowerCase() === 'android';

  const select = (id) => (isAndroid ? `//*[@content-desc="${id}"]` : `id=${id}`);

  await driver.pause(4000);

  try {
    const goToLoginScreen = await $(select(GO_TO_LOGIN_SCREEN_ID));
    await goToLoginScreen.waitForDisplayed({ timeout: 10000 });
    await goToLoginScreen.click();
  } catch {
    console.log('Already in sign in screen.');
  }

  try {
    const emailLoginBtn = await $(select(AUTH_EMAIL_LOGIN_BTN));
    await emailLoginBtn.waitForDisplayed({ timeout: 10000 });
    await emailLoginBtn.click();
  } catch (error) {
    const emailLoginBtn2 = await $(select(AUTH_EMAIL_LOGIN_BTN_2));
    await emailLoginBtn2.waitForDisplayed({ timeout: 10000 });
    await emailLoginBtn2.click();
  }

  const emailInput = await $(select(AUTH_INPUT_EMAIL));
  await emailInput.waitForDisplayed({ timeout: 10000 });
  await emailInput.click();
  await emailInput.setValue('vitor+prowlere2e@zebedee.io');

  const passwordInput = await $(select(AUTH_INPUT_PASSWORD));
  await passwordInput.waitForDisplayed({ timeout: 10000 });
  await passwordInput.click();
  await passwordInput.setValue('Zebedee123');

  await $(select(AUTH_BTN_SUBMIT_FORM)).click();
  await driver.pause(7000);
  await $(select(HOME_SCREEN_WRAPPER)).waitForDisplayed({ timeout: 10000 });
};
