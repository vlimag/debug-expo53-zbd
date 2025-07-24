import { Platform } from 'react-native';
import { getBundleId } from 'react-native-device-info';

import { MAGNETO_NGROK_URL, LOCAL_IP, USE_LOCAL_MAGNETO } from '@env';

// Constants
import { PROD_APP_BUNDLE_ID } from '../constants/appsflyer';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import { isAndroid, isIOS } from '../constants/is-platform';
import { AppLovinAdType, applovinAdUnits } from '../constants/applovin';

export const ZBD_ENV = {
  API: 'api', // #### NEVER CHANGE THIS LINE ####
  VOLTORB: 'voltorb',
  X2: 'x2',
  X1: 'x1',
};

const PROD: string = ZBD_ENV.API; // #### NEVER CHANGE THIS LINE ####

const bundleId = getBundleId();

export const isQaApp = bundleId.includes('qa');
export const isPreviewApp = bundleId.includes('preview');
export const isProdApp = bundleId === PROD_APP_BUNDLE_ID;

export const handleProdEnv = () => {
  if (bundleId === PROD_APP_BUNDLE_ID) return PROD; // #### NEVER CHANGE THIS LINE ####

  if (isPreviewApp) return ZBD_ENV.API; // ZBD PREVIEW should always be production
  if (isQaApp) return ZBD_ENV.VOLTORB; // Shouldn't be prod otherwise e2e wont pass

  return ZBD_ENV.X1; // ZBD DEV App Prod Mode environemnt
};

export const prodEnv = handleProdEnv(); // #### NEVER CHANGE THIS LINE ####
export const localEnv: string = ZBD_ENV.API;

export const handleMagnetoApi = ({ env }: { env: string }) => {
  if (__DEV__ && USE_LOCAL_MAGNETO) {
    if (MAGNETO_NGROK_URL) return `${MAGNETO_NGROK_URL}/api`;
    return `http://${LOCAL_IP}:3000/api`;
  }
  switch (env) {
    case ZBD_ENV.VOLTORB:
      return 'https://voltorb.zbd.so/api';
    case ZBD_ENV.X1:
      return 'https://x1.zbd.so/api';
    case ZBD_ENV.X2:
      return 'https://x2.zbd.so/api';
    case ZBD_ENV.API:
    default:
      return 'https://magneto-zbd.vercel.app/api'; // #### NEVER CHANGE THIS LINE ####
  }
};

const devEnv = (__DEV__ && localEnv !== PROD) || (!__DEV__ && prodEnv !== PROD);

export const BASE_URL = __DEV__ ? `${localEnv}.zebedee.io` : `${prodEnv}.zebedee.io`;
export const isProd = BASE_URL.includes(ZBD_ENV.API);
export const isVoltorb = BASE_URL.includes(ZBD_ENV.VOLTORB);

const MAGNETO_BASE_URL = handleMagnetoApi({ env: __DEV__ ? localEnv : prodEnv }); // #### NEVER CHANGE THIS LINE ####

const getAppVariant = () => {
  if (isProdApp) return 'prod';
  if (isPreviewApp) return 'preview';
  if (isQaApp) return 'qa';
  return 'dev';
};

// AppLovin - We gotta set specific Ad IDs for specific Ad types - Otherwise it will throw an error
const getAppLovinAdUnitId = ({ type }: { type: AppLovinAdType }) => {
  const env = getAppVariant();
  const platform = isIOS ? PLATFORM_IOS : PLATFORM_ANDROID;
  return applovinAdUnits[type][env][platform];
};

const ZBD_OFFERS_PATH = '/zbd-offers';

export const CONFIG_ENV = {
  // UI Capabilities
  HAS_BITSTAMP_ACCESS: true,

  // // Base URLs
  API_BASE_URL: `https://${BASE_URL}/api/internal/v1`,
  API_BASE_PUBLIC_URL: `https://${BASE_URL}/api/v1`, // used in earn service
  PUBLIC_API_BASE_URL: `https://${BASE_URL}/api/public/v1`,
  API_OAUTH2_BASE_URL: `https://${BASE_URL}/v0`,
  WS_BASE_URL: `wss://${BASE_URL}/api/internal/v1/subscribe`,
  API_BASE_URL_V2: `https://${BASE_URL}/api/internal/v2`,
  API_BASE_URL_V2_AUTH: `https://${BASE_URL}/api/v2`,
  API_V0_BASE_PUBLIC_URL: `https://${BASE_URL}/api/v0`,

  // Magneto Base URL
  MAGNETO_V1: `${MAGNETO_BASE_URL}/v1`,
  MAGNETO_V2: `${MAGNETO_BASE_URL}/v2`,
  MAGNETO_V3: `${MAGNETO_BASE_URL}/v3`,

  // Unleash
  UNLEASH_PROXY_URL: `https://${BASE_URL}/unleash/proxy`,

  // HubDB
  HS_LINKED_ACCOUNTS_SUGGESTED_PARTNERS: '5692023',
  HS_KNOWN_PROV_LIGHTNING_ADDRESS: '5697073',
  HB_LEGAL_DISCLOSURES: '7503393',
  HB_LEARN: '16291911',
  HB_COMMUNITY: '20199823',

  // Endpoints
  MY_USER_ENDPOINT: '/me',
  MY_USER_ENDPOINT_V2: '/principal-account/me',
  USERS_ENDPOINT: '/users',
  LOGIN_ENDPOINT: '/login',
  SIGNUP_ENDPOINT: '/signup',
  USER_FETCH_BY_USER_ID_ENDPOINT: '/userid',
  ENTITIES_FETCH_BY_ID_ENDPOINT: '/entities-by-id',
  RESET_PASSWORD_ENDPOINT: '/reset-password',
  FORGOT_PASSWORD_ENDPOINT: '/forgot-password',
  USERNAME_AVAILABLE_ENDPOINT: '/username-available',
  DEVICES_ENDPOINT: '/devices',
  ZBD_GG_ENDPOINT: '/my-zbdgg',
  ZBD_GG_STREAM_ENDPOINT: '/static-charges',
  CHARGES_ENDPOINT: '/charges',
  MY_WALLET_ENDPOINT: '/wallet',
  WALLETS: '/wallets',
  REWARDS: '/rewards',
  PAYMENTS_ENDPOINT: '/payments',
  PAYMENTS_ENDPOINT_2: '/ln-address/send-payment',

  // better analytics
  VOUCHERS_ENDPOINT: '/vouchers',
  CREATE_VOUCHER_ENDPOINT: '/create-voucher',
  REVOKE_VOUCHER_ENDPOINT: '/revoke-voucher',
  REDEEM_VOUCHER_ENDPOINT: '/redeem-voucher',
  BTC_TICKER_ENDPOINT: '/btc-usd',
  OAUTH_ENDPOINT: '/oauth',
  OAUTH_INFO_ENDPOINT: '/oauth-info',
  PROBE_INVOICE_ENDPOINT: '/probe-invoice',
  TRANSACTIONS_ENDPOINT: '/transactions',
  TRANSACTIONS_VOUCHER_ENDPOINT: '/transactions/voucher',
  PUSH_NOTIFICATIONS_ENDPOINT: '/notifications',
  SYSTEM_NOTIFICATIONS_ENDPOINT: '/system-notifications/mobile-wallet',
  BITSTAMP_TOP_UP_ENDPOINT: '/bts/top-up',
  TWO_FACTOR_AUTH_CODE_ENDPOINT: '/totp-code',
  TWO_FACTOR_AUTH_VALIDATE_ENDPOINT: '/totp-validate-2',
  ENABLE_TWO_FACTOR_ENDPOINT: '/enable-totp',
  DISABLE_TWO_FACTOR_ENDPOINT: '/disable-totp',
  GET_2FA_BACKUP_ENDPOINT: '/codes/login',
  LOGIN_2FA_BACKUP_VALIDATE_ENDPOINT: '/codes-validate/login',
  PEER_PAYMENT_ENDPOINT: '/peer-payment',
  PEER_PAYMENT_UPDATE_ENDPOINT: '/peer-payment-update',
  PEER_PAYMENT_2_ENDPOINT: '/peer-payment-2',
  PEER_PAYMENT_2_UPDATE_ENDPOINT: '/peer-payment-2-update',
  USER_SEARCH_BY_USERNAME_EMAIL_ENDPOINT: '/user-search',
  SEND_EMAIL_VERIFICATION_ENDPOINT: '/send-verification',
  VALIDATE_EMAIL_VERIFICATION_ENDPOINT: '/validate-email',
  ID_VERIFICATION_STATUS_ENDPOINT: '/identity-status',
  ID_VERIFICATION_PROVIDER_ENDPOINT: '/identity-provider',
  ID_VERIFICATION_PASSBASE_STATUS_PROCESSING: '/id-verification/passbase/status-processing',
  ID_VERIFICATION_BITNOB: '/bitnob',
  ID_VERIFICATION_ONFIDO_TOKEN: '/onfido/sdk-token',
  ID_VERIFICATION_ONFIDO_WORKFLOW_ID: '/onfido/workflow-run',
  GAMER_TAG_ENDPOINT: '/gamertag',
  CURRENT_LIMITS_ENDPOINT: '/limits/current',
  QRAUTH_ENDPOINT: '/qrauth',
  QROAUTH2_ENDPOINT: '/oauth2/qrcode-login',
  USER_CONNECTIONS_ENDPOINT: '/user-connection-list',
  USER_BY_PUB_STATIC_CHARGE_ENDPOINT: '/user-pub-static-charge',
  TEMP_TERM_VISIBLE_ENDPOINT: '/temp-terms-visible',
  S3_SIGN_ENDPOINT: '/s3-sign',
  GET_HUBDB_TABLE: '/hub-db',
  PERSON: '/person',

  // Compliance
  DISCLOSURES: '/disclosures',
  STATEMENTS: '/account-statements',

  // CPX Research
  get CPX_APP_ID() {
    return isAndroid ? '24918' : '24852';
  },
  get CPX_APP_HASH() {
    return isAndroid ? 'iupChg3I8zpNG7Qgva5PDFUY8hEJjpdd' : 'EixE8hV6rsM2OpVzXb9iyoKUPzeugwh4';
  },

  // Adgem
  ADGEM_URL: 'https://api.adgem.com/v1/wall?',
  ADGEM_APP_ID: '30526',

  // Plaid
  PLAID_LINK_TOKEN: '/users/vendors/0c251465-d433-4f58-9417-cd43ac9cd705/link-token',
  PLAID_LINK_ACCOUNT: '/users/vendors/0c251465-d433-4f58-9417-cd43ac9cd705/link',
  PLAID_UNLINK_ACCOUNT: '/users/vendors/0c251465-d433-4f58-9417-cd43ac9cd705/unlink',
  PLAID_ACCOUNTS: '/users/vendors/0c251465-d433-4f58-9417-cd43ac9cd705/accounts',

  // * MAGNETO * //
  // Health
  HEALTH_ZBD: '/health/zbd',

  // Net Revenue
  NET_REVENUE: '/net-revenue',

  // Launch Data
  LAUNCH_DATA_AUTH: '/launch-data/auth',
  LAUNCH_DATA_NO_AUTH: '/launch-data/no-auth',

  // Custom Offers
  UPDATE_CUSTOM_OFFER_STATUS: '/custom-offers/update-status',
  CREATE_CUSTOM_OFFER_CLICK: '/custom-offers/create-click',

  // Polls
  GET_TODAYS_POLL: '/polls/today',
  GET_POLL_CONFIG: '/polls/today/config',
  GET_POLL_RESULTS: '/polls/results',
  GET_POLL_STATUS: '/polls/status',
  SUBMIT_POLL: '/polls/submit',
  CLAIM_POLL: '/polls/claim',
  POLL_STREAK: '/polls/streak',

  // Ads
  GET_AD_CONFIG: '/ads/config',
  CASHOUT_CONFIG: '/cash-out/config',
  GET_ONBOARDING_QUESTS: '/onboarding-quest/get',
  PAY_ONBOARDING_QUEST: '/onboarding-quest/payout',
  ACK_EXPIRED_QUEST: '/onboarding-quest/ack-expired',

  // Earn
  EARN_ACTIVITY: '/earn/activity',
  EARN_PENDING_EARNINGS: '/earn/pending-earnings',
  EARN_PROMOS: '/earn/promos',
  EARN_CONTEST_EARNINGS: '/earn/contest/earnings',

  // Adgate
  ADGATE_USER_OFFERS: '/adgate/user/get-offers',
  ADGATE_USER_OFFER_HISTORY: '/adgate/user/get-offer-history',
  ADGATE_USER_HISTORY: '/adgate/user/get-history',
  ADGATE_INSTANT_USER: '/adgate/user/instant-user',
  GET_ARCADE_QUEST: '/adgate/quest/get',
  START_ARCADE_QUEST: '/adgate/quest/start',
  CLAIM_ARCADE_QUEST: '/adgate/quest/claim',
  EXPIRE_ARCADE_QUEST: '/adgate/quest/expire',

  // Prompts
  PROMPTS_GET_CONFIG: '/prompts/get',
  POST_APP_REVIEW: '/prompts/set',

  // General
  USER_IP_ADDRESS: '/users/ip-address',
  USER_PREFERENCES: '/users/preferences',
  BANNED_VERSIONS: '/banned-versions',
  MAINTENANCE_MODE: '/maintenance-mode',
  GET_REFERRAL_CODE: '/referrals/me',
  POST_REFERRAL_CODE: '/referrals/store',
  GET_CAN_USE_REFERRAL_CODE: '/referrals/can-use-referral',

  FIRST_PARTY_OFFERS: {
    OFFERS: `${ZBD_OFFERS_PATH}/offers`,
    OFFER_DETAILS: `${ZBD_OFFERS_PATH}/offer-details`,
    CATEGORIES: `${ZBD_OFFERS_PATH}/categories`,
    USER_EARNING: `${ZBD_OFFERS_PATH}/user/earnings`,
    USER_OFFERS: `${ZBD_OFFERS_PATH}/user/offers`,
    GET_LINK: `${ZBD_OFFERS_PATH}/link`,
    ACTIVE_CONTEST: `${ZBD_OFFERS_PATH}/contest/active`,
    USER_CONTEST_ENTRIES: `${ZBD_OFFERS_PATH}/contest/user/entries`,
    CONTEST_SATS_MULTIPLIER: `${ZBD_OFFERS_PATH}/contest/sats-multiplier`,
  },

  // END MAGNETO ENDOINTS

  // SENTRY DSN
  SENTRY_DSN: 'https://64ddffb58038486f96f86f352a7f9021@o1294512.ingest.sentry.io/6528622',
  SENTRY_DSN_TEST: 'https://fec2ed551e484f3dbb0e139904c194f6@o1294512.ingest.sentry.io/4505528926404608',

  // Applovin
  GET_APPLOVIN_ALLOWED: '/applovin/allowed',

  // Social invite
  SOCIAL_INVITE_VALIDATE: '/invites/validate',
  REFERRED_USERS: '/referrals/me/referred',

  // Settings
  CURRENCIES: '/currencies',
  SETTINGS: '/wallet/settings',

  // Utils
  MSATS_TO_CURRENCY: '/currency-quotes/msats-to-currency',
  CURRENCY_TO_MSATS: '/currency-quotes/currency-to-msats',

  // Account Linking
  USER_LN_ADDRESS: '/user-lightning-address',
  GET_USER_SUPPORTED_ACCOUNTS: '/user-available-linked-account',

  // Bitnob flow
  BITNOB_BASE_URL: 'https://oauth.bitnob.co/login',
  BITNOB_CLIENT_ID: devEnv ? '1c91fa23e7277c13d952' : '756b125529c620b8aaa7',
  BITNOB_REDIRECT_URL: encodeURIComponent(
    devEnv ? `https://accounts.${localEnv}.zebedee.io/bitnob` : 'https://accounts.zebedee.io/bitnob'
  ),

  // Connected Apps
  GET_CONNECTED_APPS: '/authorizations',
  GET_CONNECTED_APP_DETAILS: '/authorizations',

  // Public
  PUBLIC_FETCH_USER_BY_GAMERTAG: '/user',
  GET_DISCLOSURES: '/disclosures', // used to get users accepted disclosures before signing up

  // Misc
  CDN_URL: 'https://cdn.zebedee.io',

  // - - - - -  SECRETS - - - -

  // Social
  DISCORD_CLIENT_ID: '694649529106038805',
  DISCORD_BASE_URL: 'https://discord.com',
  GOOGLE_IOS_CLIENT_ID: '1027516656867-9g6pfc07u37etutbsia48to7ldkv0llu.apps.googleusercontent.com',
  GOOGLE_ANDROID_CLIENT_ID: '1027516656867-ocsh7oh6qpda2frs4vqv7kv9k7js5ptm.apps.googleusercontent.com',
  GOOGLE_ANDROID_CLIENT_ID_E2E: '27325081412-87vr33qoitku1o02h43gfmmpbi9qdogu.apps.googleusercontent.com',

  // HUBDB
  get HUB_DB_DISCOVER_BITCOIN_GAMES_ID() {
    return Platform.OS === PLATFORM_ANDROID ? '7070634' : '20137871';
  },
  HUB_DB_DISCOVER_PROMO_ID: '7406140',
  HUB_DB_ALL_APPS: '7064864',
  HUB_DB_BLOG: '7406139',
  get HUB_DB_EARN_TAB() {
    return isAndroid ? '17587367' : '17585437';
  },
  HUB_DB_BITLABS_LEADERBOARD: '7469167',
  HUB_DB_EARN_PROMOS: isQaApp ? '15681548' : '14757512',

  // BITSTAMP OAuth
  BITSTAMP_BASE_URL: 'https://www.bitstamp.net',
  BITSTAMP_CLIENT_ID: 'OpMeAVv06btABxOFPiSq1WBe3t4U7bM8sAil6Juy',

  // NOTION
  NOTION_ANNOUNCEMENTS_ID: '5a9e5ebbeb1c4ecfb4126685aa636f2a',
  NOTION_EVENTS_ID: '03dfd9515cd54737ac0c5e2201b9639e',
  NOTION_GUIDES_ID: '4107ec8560904763a182b151b6ba31b7',
  NOTION_TOP_ALL_SUPPORTED_GAMES_ID: 'cccccae118104e56a5548f986332d198',
  NOTION_ENPOINT: '/notion/databases',

  // MIXPANEL
  MIXPANEL_TOKEN: devEnv ? '0f4d9b30dc6605dac0b88d46d2d430d4' : 'db48e7ca934b4ec136b37733412e2bcb',

  // New Relic
  NEW_RELIC_IOS: 'AA1daa4e54a219431d0267a8d8d9bd1d01b8092a5f-NRMA',
  NEW_RELIC_IOS_ENTITY_KEY: 'MzU2NTcyMHxNT0JJTEV8QVBQTElDQVRJT058MTEyMDA5Nzg0MA',
  NEW_RELIC_ANDROID: 'AAc7aba16d2132ed954acc8fd72872f94ce58cc09b-NRMA',
  NEW_RELIC_ANDROID_ENTITY_KEY: 'MzU2NTcyMHxNT0JJTEV8QVBQTElDQVRJT058MTEyMDA5Nzg0Mw',
  NEW_RELIC_API_KEY: 'f07b69c92e7dfbfecfd2bfc8aea6d895FFFFNRAL',

  // AppsFlyer
  APPSFLYER_DEV_KEY: 'XVtKFVyNi9zV5Uc5j8qnVG',

  // Earn
  ADJOE_SDK_ANDROID_HASH: '792045ad811a83007b470badba338118',
  ADJOE_SDK_IOS_HASH: '13ba88f97647a00ebb9702ed40f605ae',
  BITLABS_API_TOKEN: !isProd ? '3f89b104-2877-4c65-9ea7-f18cf178cd69' : '966b75d5-780f-41a0-8bcd-09094b716259',
  get TAP_RESEARCH_API_TOKEN() {
    return Platform.OS === PLATFORM_ANDROID ? 'a8edc8eba1f307370e427b7b7002afdb' : '9a6c76f60c7e37cd4c07851f0a50c840';
  },
  // Versions
  VERSION_ENV: 'prod',

  // Bitrefill
  BITREFILL_DOMAIN: 'https://embed.bitrefill.com',

  // "Local iOS" in Firebase
  APP_CHECK_DEBUG_IOS: '34BE0C40-777F-454A-932A-3925EE3C6CC2',

  // "Local Android" in Firebase
  APP_CHECK_DEBUG_ANDROID: '48DC1B3E-59F0-4E83-B0F1-06DA664C3519',

  // Fingerprint
  FINGERPRINT_PUBLIC_KEY: 'zOh6gInivwjyHVMmjPyv',

  // AppLovin
  APPLOVIN_SDK_KEY: 'AAqWK5cfgE4n9wimT3tGL06Plo9ZU3rZ1AEsRhl-G8i-GTbZInIEUKlG9TAVuA4ofIGEyTEIfL3aTq5PLSgLZx',
  REWARDED_AD_UNIT_ID: getAppLovinAdUnitId({ type: AppLovinAdType.Reward }),
  MREC_AD_UNIT_ID: getAppLovinAdUnitId({ type: AppLovinAdType.Mrec }),
  INTERSTITIAL_AD_UNIT_ID: getAppLovinAdUnitId({ type: AppLovinAdType.Interstitial }),

  // Banxa Buy BTC
  BANXA_GET_QUOTE: '/moonpay/get-quote',

  get TYR_API_KEY() {
    return Platform.OS === PLATFORM_IOS ? '345e94afa8f944fd9cbc0040567bef1a' : '5c01c8799f7a49839d16ac77f142e497';
  },
  get TYR_API_SECRET() {
    return Platform.OS === PLATFORM_IOS
      ? 'df6748f3c0aad41d75a2c0fdf02bb68cc09e62e07b84a906066df662c91705377eab53a1a775d8796ac20058c364a7a719bcb5ad6a388ac4c67d0614c23dbff6'
      : '94f8e99e1306e9f5323e8ae5a8086b4f2caf0ab5cda1e46c107ea28b1fe1c2b10c858f0a773433b840f422bfbe7940e05bec6b2aed35373a1c4362886a63779e';
  },

  // Mychips (by MAF)
  MYCHIPS_API_KEY: '4a0d50a8788f428188067222acb2d597',
  get MYCHIPS_AD_UNIT() {
    return isAndroid ? '1b68be57-9501-41db-a424-1ae0d25a2727' : '72adfe13-b3cc-4c4e-bb9c-d26bfa6bcdad';
  },

  LOGROCKET_SLUG: 'e40zgm/zbd',
};
