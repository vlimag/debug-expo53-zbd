// E2E IDs
export {
  // Authentication
  AUTH_HOME_WRAPPER,
  AUTH_INPUT_EMAIL,
  AUTH_INPUT_PASSWORD,
  AUTH_BTN_SUBMIT_FORM,
  AUTH_LOGIN_SCREEN_CONTAINER,
  AUTH_BTN_NAVIGATE_FORMS,
  AUTH_GOOGLE_BTN,
  AUTH_EMAIL_BTN,
  AUTH_EMAIL_LOGIN_BTN,
  AUTH_EMAIL_LOGIN_BTN_2,
  AUTH_SIGN_UP_BTN,
  AUTH_SIGN_IN_FORGOT_PASS,
  AUTH_RESET_PASS_WRAPPER,
  AUTH_SET_BIRTHDAY_WRAPPER,
  AUTH_SIGN_UP_FORMS_WRAPPER,
  AUTH_EMAIL_SIGNUP_INPUT,
  AUTH_PASSWORD_SIGNUP_INPUT,
  AUTH_PASSWORD_RESET_SUCCESS,
  AUTH_NAVBAR_BTN,
  GO_TO_LOGIN_SCREEN_ID,
  AUTH_SIGNUP_WRAPPER_ID, // Earn Screen
  WALLET_SCREEN_WRAPPER, // Earn Cards
  HOME_SCREEN_WRAPPER,
  OAUTH_SIGNUP_WITH_GOOGLE_ID,
  NAVBAR_WRAPPER_OPEN_PROFILE as NAVBAR_WRAPPER_OPEN_DRAWER,
  SIGN_OUT_BTN_ID,
  ONBOARDING_EARNING_SCREEN_BTN,
  ONBOARDING_EARNING_LINK_GAME,
  PUSH_NOTIFICATION_DENY_ID,
  E2E_CTA_BTN,
  SEND_PAYMENT_HOME_BTN,
  SEND_PAYMENT_NEXT_BTN,
  SELECT_RECIPIENTS_BTN,
  RECIPIENT_INPUT,
  CHOOSE_USERS_BTN,
  PAY_BTN,
  PAYMENT_SUCCESS_CLOSE_BTN,
  USAGE_PROMPT_SKIP,
  TERMS_AND_CONDITIONS_BTN_ID,
} from '../../e2e/test/constants';

export const GENERIC_ISSUE_WRAPPER = 'GenericIssue-View-Wrapper';

// Atom components
export const BUTTON_WRAPPER = 'Atom-Button-Wrapper';

// Info Screens
export const LIGHTING_ADDRESS_SCREEN_ID = 'LightningAddressScreen-View-Wrapper';

export const FLOAT_BUTTON_TEST_ID = 'float-button';
// Molecules
export const IN_APP_BOTTOMSHEET_WRAPPER_ID = 'InAppBottomSheet-View-Wrapper';

export const HOME_CARD_WRAPPER_ID = 'HomeCard-View-Wrapper';
// Gaming Module
export const GAMING_BTN_CHECKGAMES = 'GamingModule-Button-CheckGames';

export const GAMING_BTN_ALLGAMES = 'GamingModule-Button-AllGames';

export const GAMING_BTN_TOGGLE = 'GamingModule-Button-Toggle';

export const GAMING_BTN_HERO = 'GamingModule-Button-Hero';

export const GAMING_BTN_ANNOUNCEMENTS = 'GamingModule-Button-Announcements';

export const GAMING_BTN_EVENTS = 'GamingModule-Button-Events';

export const GAMING_BTN_GUIDES = 'GamingModule-Button-Guides';

export const GAMING_BTN_TOP_GAMES = 'GamingModule-Button-TopGames';

export const BANNER_SECTION_ID = 'GamingBannerSection-Touchable-Wrapper';

export const GAMING_DISCOVER_CARD = 'GamingSectionDiscoverCard-Touchable-Wrapper';
// the suffix of these values corresponds to what we get back from the BE, do not change them or else the tests will break
export const BANNER_SECTION_ID_DAILY_POOL = 'GamingBannerSection-Touchable-Wrapper_poll';

export const BANNER_SECTION_ID_AD_GATE = 'GamingBannerSection-Touchable-Wrapper_adate';

export const BANNER_SECTION_ID_BITLABS = 'GamingBannerSection-Touchable-Wrapper_bitlabs';

export const BANNER_SECTION_ID_AD_JOE = 'GamingBannerSection-Touchable-Wrapper_adjoe';

export const BANNER_SECTION_SUSPENDED = 'GamingBannerSection-Touchable-Wrapper_suspended';

// Earn IDs
export const EARN_CARD_WRAPPER_ID = 'EarnCard-View-Wrapper';

// Sats Converter
export const SATS_CONVERTER_SCREEN_WRAPPER = 'SatsConverter-View-Wrapper';
export const SATS_CONVERTER_HOME_TOOL_WRAPPER = 'SatsConverterHomTool-View-Wrapper';

// Custom Offers
export const CUSTOM_OFFER_CARD_WRAPPER = 'CustomOfferCard-View-Wrapper';

// Linked Accounts
export const LINKED_ACC_BTN_ADDRESS = 'LinkedAccounts-TextInput-address';

export const LINKED_ACC_BTN_SAVE_CUSTOM = 'LinkedAccounts-Button-SaveCustom';

export const LINKED_ACC_BTN_CONFIRM = 'LinkedAccounts-Button-ConfirmTransfer';

export const LINKED_ACC_BTN_PARTNERNEXT = 'LinkedAccounts-Button-PartnerNext';

export const LINKED_ACC_BTN_TRANSFERNEXT = 'LinkedAccounts-Button-TransferNext';
// Navigation
export const BOTTOM_TAB_NAVIGATION_ID = 'TabBarItems-Touchable-Wrapper';

export const NAVBAR_WRAPPER_ID = 'NavBar-View-Wrapper';
// Wallet Screen
export const CAMERA_ICON_ID = 'WalletScreen-Button-Wrapper';
// Camera Screen
export const CAMERA_SCREEN_WRAPPER = 'CameraScreen-View-Wrapper';
// Pay Request Screen
export const PAY_REQUEST_SCREEN_WRAPPER_ID = 'PayRequestScreen-View-Wrapper';
// Peer Payment Screen
export const PEER_PAYMENT_SCREEN_WRAPPER_ID = 'PeerPaymentScreen-View-Wrapper';
// Peer Payment Screen
export const SUCCESS_ACTION_SCREEN_WRAPPER_ID = 'SuccessActionScreen-View-Wrapper';
// Choose Amount
export const CHOOSE_AMOUNT_WRAPPER_ID = 'ChooseAmount-View-Wrapper';
// My ZBD Screen
export const MY_ZBD_WRAPPER_ID = 'MyZBD-View-Wrapper';
// Link Lightning address
export const LINK_LIGHTNING_ADDR_WRAPPER_ID = 'LinkLNAddr-View-Wrapper';
// CashOut Radial Screen
export const CASHOUT_RADIAL_WRAPPER_ID = 'CashoutRadial-View-Wrapper';
// Cashapp summary Screen
export const CASHAPP_SUMMARY_WRAPPER_ID = 'CashAppSummary-View-Wrapper';
// Cashapp guide Screen
export const CASHAPP_GUIDE_WRAPPER_ID = 'ThirdPartyCashoutGuide-View-Wrapper';
// Gaming Screen
export const GAMING_SCREEN_WRAPPER_ID = 'GamingScreen-View-Wrapper';
// Quests Screen
export const QUESTS_SCREEN_WRAPPER_ID = 'QuestsScreen-View-Wrapper';
// ADJOE_ONBOARDING Screen
export const ADJOE_ONBOARDING_SCREEN_WRAPPER_ID = 'ADJOE_ONBOARDINGScreen-View-Wrapper';
// BITNOB_DENIED Screen
export const BITNOB_DENIED_SCREEN_WRAPPER_ID = 'BITNOB_DENIEDScreen-View-Wrapper';
// BITSTAMP_ACCOUNTS Screen
export const BITSTAMP_ACCOUNTS_SCREEN_WRAPPER_ID = 'BITSTAMP_ACCOUNTSScreen-View-Wrapper';
// BITSTAMP_TOPUP_CONFIRM Screen
export const BITSTAMP_TOPUP_CONFIRM_SCREEN_WRAPPER_ID = 'BITSTAMP_TOPUP_CONFIRMScreen-View-Wrapper';
// BITSTAMP_TOPUP Screen
export const BITSTAMP_TOPUP_SCREEN_WRAPPER_ID = 'BITSTAMP_TOPUPScreen-View-Wrapper';
// All Games Screen
export const ALL_GAMES_WRAPPER_ID = 'AllGames-View-Wrapper';
// Profile Screen
export const PROFILE_SCREEN_WRAPPER_ID = 'ProfileScreen-View-Wrapper';
export const SETTINGS_AFFILIATE_WRAPPER_ID = 'SETTINGS_AFFILIATE_WRAPPER_ID';
// Simple Menu Screen
export const SIMPLE_MENU_SCREEN_WRAPPER_ID = 'SimpleMenuScreen-View-Wrapper';
// Personal Settings Screen
export const PERSONAL_SETTINGS_SCREEN_WRAPPER_ID = 'PersonalSettingsScreen-View-Wrapper';
// Security Screen
export const SECURITY_SETTINGS_SCREEN_WRAPPER_ID = 'SecuritySettingsScreen-View-Wrapper';
// Notifications Screen
export const NOTIFICATIONS_SETTINGS_SCREEN_WRAPPER_ID = 'NotificationsSettingsScreen-View-Wrapper';
// Initial Bitlabs Screen
export const AFFILIATE_SCREEN_WRAPPER_ID = 'AffiliateScreenScreen-View-Wrapper';
// Lightning Linked Accounts Screen
export const LIGHTNING_LINKING_SCREEN_WRAPPER_ID = 'LightningAccountsScreen-View-Wrapper';
// Linking Account Screen
export const LINKING_ACCOUNT_SCREEN_WRAPPER_ID = 'LinkingAccountScreen-View-Wrapper';
// Plaid Linked Accounts Screen
export const PLAID_LINKED_ACCOUNTS_SCREEN_WRAPPER_ID = 'PlaidLinkedAccountsScreen-View-Wrapper';
// Preview Cashout Screen
export const PREVIEW_CASHOUT_SCREEN_WRAPPER_ID = 'PreviewCashout-View-Wrapper';
// Current Limits Screen
export const CURRENT_LIMITS_SCREEN_WRAPPER_ID = 'CurrentLimits-View-Wrapper';
// Currencies Screen
export const CURRENCIES_SCREEN_WRAPPER_ID = 'CurrenciesScreen-View-Wrapper';
// Webview Screen
export const WEBVIEW_SCREEN_WRAPPER_ID = 'WebviewScreen-View-Wrapper';
// Connected Apps Screen
export const CONNECTED_APPS_SCREEN_WRAPPER_ID = 'ConnectedAppsScreen-View-Wrapper';
// Connected App Details Screen
export const CONNECTED_APPS_DETAILS_SCREEN_WRAPPER_ID = 'ConnectedAppsDetailsScreen-View-Wrapper';
// More Settings Screen
export const MORE_SETTINGS_SCREEN_WRAPPER_ID = 'MoreSettingsScreen-View-Wrapper';
// Vouchers Screen
export const VOUCHERS_SCREEN_WRAPPER_ID = 'VouchersScreen-View-Wrapper';
// Vouchers Screen
export const CREATE_VOUCHERS_SCREEN_WRAPPER_ID = 'CreateVouchersScreen-View-Wrapper';
// Vouchers Screen
export const REDEEM_VOUCHERS_SCREEN_WRAPPER_ID = 'RedeemVouchersScreen-View-Wrapper';
// Application Info Screen
export const APPLICATION_INFO_SCREEN_WRAPPER_ID = 'ApplicationInfoScreen-View-Wrapper';
// Support Screen
export const SUPPORT_SCREEN_WRAPPER_ID = 'SupportScreen-View-Wrapper';
//  Support Menu
export const SUPPORT_MENU_ID = 'SupportMenuScreen-View-Wrapper';
// Social Notifications Screen
export const ACTIVITY_SCREEN_WRAPPER_ID = 'ActivityScreen-View-Wrapper';
// Earn Activity Screen
export const OFFERS_ACTIVITY_SCREEN_WRAPPER_ID = 'OffersActivityScreen-View-Wrapper';
// Adgate Webview Screen
export const ADGATE_WEBVIEW_SCREEN_WRAPPER_ID = 'AdgateWebviewScreen-View-Wrapper';
// Adgate Native Offers Screen
export const ADGATE_OFFERS_SCREEN_WRAPPER_ID = 'AdgateOffersScreen-View-Wrapper';
// Adgate Native Offer Screen
export const ADGATE_OFFER_SCREEN_WRAPPER_ID = 'AdgateOfferScreen-View-Wrapper';
// SurveysScree
export const SURVEYS_SCREEN_WRAPPER_ID = 'SurveysScreen-View-Wrapper';
// Email Verification Screen
export const EMAIL_VERIFICATION_SCREEN_TEXT_INPUT_CODE = 'EmailVerificationScreen-TextInput-Code';
// Poll Watch video button
export const POLLS_WATCH_VIDEO_BUTTON = 'Polls-WatchVideo-Button';
// Rate prompts
export const RATE_PROMPT = 'RatePrompt';
// Rate Prompt skip
export const RATE_PROMPT_SKIP = 'RatePrompt-SKIP-Button';
// Usage prompt
export const USAGE_PROMPT = 'UsagePrompt';
// Suspensions screen
export const SUSPENSIONS_SCREEN_WRAPPER_ID = 'SuspensionsScreen-View-Wrapper';
// Banxa Checout Webview
export const BANXA_CHECKOUT_SCREEN_WRAPPER_ID = 'BANXA_CHECKOUT_SCREEN_WRAPPER_ID';
// Affiliate Screen
export const REFERRAL_SCREEN_COPY_TEST_ID = 'ReferralScreen-Copy-Test-Id';
export const REFERRAL_SCREEN_ACTIVITY_INDICATOR_TEST_ID = 'ReferralScreen-ActivityIndication-Test-Id';
// Time Left Card
export const TIME_LEFT_CARD_ID = 'TIME_LEFT_CARD_ID';
// Cash Out Keyboard
export const CASHOUT_KEYBOARD_ACTIVITY_INDICATOR_TEST_ID = 'CashoutKeyboard-ActivityIndication-Test-Id';
export const CASHOUT_SWAP_BUTTON_TEST_ID = 'CASHOUT_SWAP_BUTTON_TEST_ID';
export const CASHOUT_RADIAL_WRAPPER_TEST_ID = 'CASHOUT_RADIAL_WRAPPER_TEST_ID';
export const CASHOUT_SLIDER_TEST_ID = 'CASHOUT_SLIDER_TEST_ID';
export const CASHOUT_SVG_GRADIENT_PATH_TEST_ID = 'CASHOUT_SVG_GRADIENT_PATH_TEST_ID';
export const CASHOUT_CIRCLE_SLIDER_TEST_ID = 'CASHOUT_CIRCLE_SLIDER_TEST_ID';
// Location Box
export const LOCATION_BOX_ACTIVITY_INDICATOR_TEST_ID = 'LOCATION_BOX_ACTIVITY_INDICATOR_TEST_ID';
// Switch with icon
export const SWITCH_WITH_ICON_OPTION_ICON = 'SWITCH_WITH_ICON_OPTION_ICON';

// Coin loader component
export const COIN_LOADER_WRAPPER = 'coinLoaderComponent-View-Wrapper';

// Cashout withdraw flag
export const CASHOUT_NAVBAR_FLAG = 'cashoutNavbarFlagComponent';

// Statements screen
export const STATEMENTS_SCREEN_WRAPPER = 'StatementsScreen-View-Wrapper';

// Wallet screen notifications
export const WALLET_BALANCE_LIMIT_REACHED_TEST_ID = 'WALLET_BALANCE_LIMIT_REACHED_TEST_ID';

export const GENERIC_NOTIFICATION_CLOSE_BUTTON_TEST_ID = 'GENERIC_NOTIFICATION_CLOSE_BUTTON_TEST_ID';

// ZBD OFFERS
export const ZBD_OFFERS_QUESTS_ROUTE_WRAPPER_ID = 'ZbdOffersQuestsScreen-View-Wrapper';
export const QUEST_DETAILS_ROUTE_WRAPPER_ID = 'QuestsDetailsScreen-View-Wrapper';
export const QUEST_NAVIGATOR_ID = 'QuestsNavigator-View-Wrapper';
export const QUEST_DEFAULT_CARD_WRAPPER_ID = 'QuestsDefaultCard-View-Wrapper';
export const ALL_OFFERS_SCREEN_ID = 'AllOffersScreen-View-Wrapper';
export const USER_OFFERS_TAB_BUTTON_ID = 'UserOffers-tab-button';
export const USER_OFFERS_SCREEN_ID = 'UserOffersScreen-View-Wrapper';

// Skeleton
export const SKELETON_CARD_WRAPPER_ID = 'SkeletontCard-View-Wrapper';

// Onboarding Quest
export const ONBOARDING_QUEST_DETAILS_WRAPPER_ID = 'OnboardingQuestScreen-View-Wrapper';

// Onbaording
export const ONBOARDING_SCREEN_WRAPPER_ID = 'OnboardingScreen-View-Wrapper';
