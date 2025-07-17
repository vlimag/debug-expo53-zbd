// @ts-nocheck
import {
  SEND_PAYMENT_HOME_BTN,
  SEND_PAYMENT_NEXT_BTN,
  SELECT_RECIPIENTS_BTN,
  RECIPIENT_INPUT,
  PAY_BTN,
  CHOOSE_USERS_BTN,
  PAYMENT_SUCCESS_CLOSE_BTN,
} from '../constants';

export const sendPaymentTest = async () => {
  const isAndroid = driver.capabilities.platformName.toLowerCase() === 'android';

  // Helper function for selecting elements
  // Android uses content-desc, iOS uses the accessibility id
  const select = (id) => (isAndroid ? `//*[@content-desc="${id}"]` : `id=${id}`);

  await driver.pause(4000);

  // First step is clicking the games tab
  const WALLET_TAB_ID = 'tab-item-5';
  const gamesTab = await $(select(WALLET_TAB_ID));
  await gamesTab.waitForDisplayed({ timeout: 5000 });
  await gamesTab.click();

  await driver.pause(4000);

  // 1. Click the "Send Payment" button on Home
  const sendPaymentHomeBtn = await $(select(SEND_PAYMENT_HOME_BTN));
  await sendPaymentHomeBtn.waitForDisplayed({ timeout: 5000 });
  await sendPaymentHomeBtn.click();

  // 2. Press button "1" on the keyboard
  const keyboardKey1 = await $(select('keyboard-key-1'));
  await keyboardKey1.waitForDisplayed({ timeout: 5000 });
  await keyboardKey1.click();

  // 3. Press the "Next" button
  const sendPaymentNextBtn = await $(select(SEND_PAYMENT_NEXT_BTN));
  await sendPaymentNextBtn.waitForDisplayed({ timeout: 5000 });
  await sendPaymentNextBtn.click();

  // 4. Click to select recipients
  const selectRecipientsBtn = await $(select(SELECT_RECIPIENTS_BTN));
  await selectRecipientsBtn.waitForDisplayed({ timeout: 5000 });
  await selectRecipientsBtn.click();

  // 5. Click RECIPIENT_INPUT and type `testzebedee`
  const recipientInputField = await $(select(RECIPIENT_INPUT));
  await recipientInputField.waitForDisplayed({ timeout: 5000 });
  await recipientInputField.click();
  await recipientInputField.setValue('testzebedee');

  // 6. Click the first element in the list of recipients
  const recipientItem = await $(select('recipient-item-testzebedee'));
  await recipientItem.waitForDisplayed({ timeout: 5000 });
  await recipientItem.click();

  try {
    // 6.1 considering first one just dismissed keyboard
    const recipientItem = await $(select('recipient-item-testzebedee'));
    await recipientItem.waitForDisplayed({ timeout: 5000 });
    await recipientItem.click();
  } catch (error) {
    console.log('Recipient item not found');
  }

  // 7. Click "Choose users" button
  const chooseUsersBtn = await $(select(CHOOSE_USERS_BTN));
  await chooseUsersBtn.waitForDisplayed({ timeout: 5000 });
  await chooseUsersBtn.click();

  // 8. Click the PAY button
  const payBtn = await $(select(PAY_BTN));
  await payBtn.waitForDisplayed({ timeout: 5000 });
  await payBtn.click();

  // 9. Close success screen
  const closeSuccessBtn = await $(select(PAYMENT_SUCCESS_CLOSE_BTN));
  await closeSuccessBtn.waitForDisplayed({ timeout: 5000 });
  await closeSuccessBtn.click();

  try {
    // 9.1 considering first one just dismissed keyboard
    const closeSuccessBtn = await $(select(PAYMENT_SUCCESS_CLOSE_BTN));
    await closeSuccessBtn.waitForDisplayed({ timeout: 5000 });
    await closeSuccessBtn.click();
  } catch {
    console.log('Close success button not found');
  }
};
