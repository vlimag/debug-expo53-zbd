/**
 * This file is used to store all the constants that are used in the tests.
 * This is to avoid hardcoding strings in the tests and make it easier to maintain.
 * We should follow the standard <SCREEN_NAME>-<ELEMENT_TYPE>-<ELEMENT_NAME/DESCRIPTION>
 */

export const E2E_BYPASS_VERIFY_EMAIL = 'e2e@zebedee.io';

export const E2E_BYPASS_VERIFY_EMAIL_2 = 'testzebedee6@gmail.com';

export const AUTH_HOME_WRAPPER = 'AuthHomeScreen-View-Wrapper';

export const AUTH_INPUT_EMAIL = 'LoginFormScreen-TextInput-Email';

export const AUTH_INPUT_PASSWORD = 'LoginFormScreen-TextInput-Password';

export const AUTH_BTN_SUBMIT_FORM = 'LoginFormScreen-Button-SubmitForm';

export const AUTH_LOGIN_SCREEN_CONTAINER = 'LoginScreen-View-Container';

export const AUTH_BTN_NAVIGATE_FORMS = 'LoginScreen-Touchable-NavigateToForms';

export const AUTH_GOOGLE_BTN = 'auth-google'; // based on map function
export const AUTH_EMAIL_BTN = 'auth-email'; // based on map function
export const AUTH_EMAIL_LOGIN_BTN = 'AuthHomeScreen-Touchable-NavigateToLoginForms';
export const AUTH_EMAIL_LOGIN_BTN_2 = 'AuthHomeScreen-Touchable-NavigateToLoginForms2';

// ### Sign up flow + Onboarding
// Initial Auth Screens
export const AUTH_SIGN_UP_BTN = 'AuthHomeScreen-Touchable-NavigateToSignUpScreen';
export const AUTH_SIGN_UP_WITH_EMAIL_BTN = 'AuthHomeScreen-Touchable-NavigateToSignUpWithEmail';
export const AUTH_RISK_WARNING_BTN = 'AuthHomeScreen-Touchable-NavigateToRiskWarningPage';

// Form Actions and screens
export const AUTH_EMAIL_SIGNUP_INPUT = 'AuthEmailSignupScreen-TextInput-Email';
export const AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN = 'EmailScreen-Touchable-Next';
export const AUTH_PASSWORD_SIGNUP_INPUT = 'AuthEmailSignupScreen-TextInput-Password';
export const AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN = 'PasswordScreen-Touchable-CreateAccount';

// Terms and conditions
export const TERMS_AND_CONDITIONS_BTN_ID = 'AuthTermsAndConditionsScreen-Touchable-AcceptTerms';

// Onboarding
// Verify Email
export const AUTH_VERIFY_EMAIL_INPUT = 'AuthVerifyEmailScreen-TextInput-Code';
export const AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN = 'VerifyEmailScreen-NextBtn-Code';

// Referral Code
export const AUTH_REFERRAL_CODE_SKIP_BTN = 'ReferralCodeScreen-SkipBtn-Code';

// Enter Name
export const AUTH_NAME_SCREEN_INPUT = 'AuthNameScreen-TextInput-Name';
export const AUTH_NAME_SCREEN_NEXT_BTN = 'VerifyEmailScreen-Touchable-Next';

// Birthday
export const AUTH_BIRTHDAY_PICKER_WRAPPER = 'AuthBirthdayScreen-View-PickerWrapper';
export const AUTH_BDAY_SCREEN_NEXT_BTN = 'BdayScreen-Touchable-Next';

// ### End of Sign up flow

export const AUTH_SIGN_IN_FORGOT_PASS = 'AuthHomeScreen-Touchable-NavigateToForgotPassScreen';

export const AUTH_RESET_PASS_WRAPPER = 'AuthResetPassScreen-View-Wrapper';

export const AUTH_SET_BIRTHDAY_WRAPPER = 'AuthBirthdayScreen-View-Wrapper';

export const AUTH_SIGN_UP_FORMS_WRAPPER = 'AuthSignUpScreen-View-FormsWrapper';

export const AUTH_PASSWORD_RESET_SUCCESS = 'AuthResetSuccessScreen-View-Wrapper';

export const AUTH_NAVBAR_BTN = 'AuthNavBar-Touchable-GoBack';

export const GO_TO_LOGIN_SCREEN_ID = 'AuthScreen-Touchable-GoToLoginScreen';

export const AUTH_SIGNUP_WRAPPER_ID = 'AuthScreen-Wrapper-SignUpVersion';

export const OAUTH_SIGNUP_WITH_GOOGLE_ID = 'AuthScreen-Wrapper-SignUpWithGoogle';

export const ONBOARDING_EARNING_SCREEN_BTN = 'OnboardingScreen-Touchable-NavigateToEarning';

export const ONBOARDING_EARNING_LINK_GAME = 'OnboardingScreen-Touchable-LinkGame';

export const PUSH_NOTIFICATION_DENY_ID = 'NotificationModal-Touchable-NoThanks';

// Earn Screen
export const HOME_SCREEN_WRAPPER = 'HomeScreen-View-Wrapper';
export const WALLET_SCREEN_WRAPPER = 'walletWrapper';
export const EARN_SCREEN_WRAPPER = 'earnWrapper';
export const GAMES_SCREEN_WRAPPER = 'gamesWrapper';

// Offerwall cards
export const E2E_CTA_BTN = 'EarnScreen-Touchable-CTA-';

// Usage Prompt skip
export const USAGE_PROMPT_SKIP = 'UsagePrompt-SKIP-Button';

// Payments
export const SEND_PAYMENT_HOME_BTN = 'HomeScreen-Touchable-SendPaymentBtn';
export const SEND_PAYMENT_NEXT_BTN = 'SendPaymentScreen-Touchable-Next';
export const SELECT_RECIPIENTS_BTN = 'SendPaymentScreen-Touchable-SelectRecipients';
export const RECIPIENT_INPUT = 'SendPaymentScreen-TextInput-Recipient';
export const CHOOSE_USERS_BTN = 'SendPaymentScreen-Touchable-ChooseUsers';
export const PAY_BTN = 'SendPaymentScreen-Touchable-Pay';
export const PAYMENT_SUCCESS_CLOSE_BTN = 'PaymentSuccessScreen-Touchable-Close';

// Earn Cards
export const BITLABS_EARN_CARD_WRAPPER_ID = 'EarnScreen-Wrapper-BitlabsCard';

// Navbar
export const NAVBAR_WRAPPER_OPEN_PROFILE = 'NavBar-View-OpenProfile';

// Settings
export const SIGN_OUT_BTN_ID = 'Profile-Touchable-SignOut';
