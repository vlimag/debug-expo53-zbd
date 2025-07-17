// @ts-nocheck
import { adjoeTest } from './earn/adjoe';
import { sendPaymentTest } from './payments/peer-payment';
import { sharedLoginFlow } from './shared/login-flow';
import { sharedSignOutFlow } from './shared/logout-flow';
import { sharedSignUpFlow } from './shared/signup-flow';
import { sharedOauthSignUpFlow } from './shared/signup-oauth-flow';

describe('Android App auth flow', () => {
  afterEach(async () => {
    await sharedSignOutFlow();
  });
  it('should be able sign up with email and go through onboarding', async () => {
    await driver.pause(4000);
    await sharedSignUpFlow();
  });
  it('should be able sign up with google and go through onboarding', async () => {
    await driver.pause(4000);
    await sharedOauthSignUpFlow();
  });
});

describe('Android App Auth Flow (No afterEach)', () => {
  it('should be able to sign in with verified email', async () => {
    await driver.pause(4000);
    await sharedLoginFlow();
  });
  it('logged in user should be able to see and use adjoe', async () => {
    await driver.pause(4000);
    await adjoeTest();
  });
  it('logged in user should be able to make a peer-payment', async () => {
    await driver.pause(4000);
    await sendPaymentTest();
  });
});
