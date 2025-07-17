// @ts-nocheck

// Utils
import { getOfferwallCtaButtonTestId } from '../../../src/utils/tests';

// Constants
import { ADJOE_TYPE, EarnTab } from '../../../src/constants/earn';
import { CTA_BTN, USAGE_PROMPT_SKIP } from '../constants';

export const adjoeTest = async () => {
  const isAndroid = driver.capabilities.platformName.toLowerCase() === 'android';

  const select = (id) => (isAndroid ? `//*[@content-desc="${id}"]` : `id=${id}`);

  await driver.pause(4000);

  // First step is clicking the games tab
  const GAMES_TAB_ID = 'tab-item-3';
  const gamesTab = await $(select(GAMES_TAB_ID));
  await gamesTab.waitForDisplayed({ timeout: 5000 });
  await gamesTab.click();

  await driver.pause(4000);

  const adjoeCta = await $(select(getOfferwallCtaButtonTestId({ offerwall: ADJOE_TYPE, tab: EarnTab.GAMES })));

  await adjoeCta.waitUntil(async () => (await adjoeCta.isDisplayed()) && (await adjoeCta.isEnabled()), {
    timeout: 15_000,
    timeoutMsg: 'Adjoe CTA never became tap-ready',
  });
  await adjoeCta.click();

  try {
    const skipModalBtn = await $(select(USAGE_PROMPT_SKIP));
    await skipModalBtn.waitForDisplayed();
    await skipModalBtn.click();
  } catch {
    console.log('No modal.');
  }

  // Handle WebView interaction (Google OAuth login)
  await driver.pause(10000);
  const contexts = await driver.getContexts();
  await driver.pause(4000);

  const webviewContext = contexts.find((ctx) => ctx.includes('WEBVIEW'));

  console.log('Available contexts:', contexts);
  if (webviewContext) {
    console.log('WEBVIEW WAS OPPENED', webviewContext);
    driver.back();
  } else {
    throw new Error('WEBVIEW NOT FOUND');
  }

  // Getting back home
  const HOME_TAB = 'tab-item-1';
  const homeTab = await $(select(HOME_TAB));
  await homeTab.waitForDisplayed({ timeout: 5000 });
  await homeTab.click();
};
