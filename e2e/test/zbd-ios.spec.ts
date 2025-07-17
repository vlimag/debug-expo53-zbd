// @ts-nocheck
import { sharedLoginFlow } from './shared/login-flow';

describe('iOS App sign in flow', () => {
  it('should be able sign in and navigate to settings', async () => {
    // Wait for the initial auth screen to be shown
    const allowButton = $('//XCUIElementTypeButton[@name="Allow"]');
    if (allowButton.isDisplayed()) {
      allowButton.click();
    }
    const allowButton2 = $('//XCUIElementTypeButton[@name="Allow"]');
    allowButton2.waitForDisplayed({ timeout: 5000 });
    if (allowButton2.isDisplayed()) {
      allowButton2.click();
    }
    await sharedLoginFlow();
  });
});
