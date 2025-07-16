const cashAppImg1 = require('../assets/images/cashout/cash-app/cashapp-guide1.png');
const cashAppImg2 = require('../assets/images/cashout/cash-app/cashapp-guide2.png');
const binance1 = require('../assets/images/cashout/binance1.png');
const binance2 = require('../assets/images/cashout/binance2.png');
const kraken1 = require('../assets/images/cashout/kraken1.png');
const kraken2 = require('../assets/images/cashout/kraken2.png');
const coinbase = require('../assets/images/cashout/coinbase.png');
const coinbase2 = require('../assets/images/cashout/coinbase2.png');
const bitfinex1 = require('../assets/images/cashout/bitfinex1.png');
const bitfinex2 = require('../assets/images/cashout/bitfinex2.png');

export const CASH_OUT_MAX_ANGLE = 359;
// To be replaced with platform response
export const MIN_REQUIRED = 5000;
// Countries
export const ALL_COUNTRIES = 'ALL';
// HubDB columns
export const HUBDB_COUNTRIES = 'countries';
export const HUBDB_PARTNER_TYPE = 'partner_type';
export const HUBDB_TOP_UP = 'Top Up';
export const HUBDB_PLATFORM_LA_TYPE = 'platform_linked_account_type';
export const HUBDB_PROVIDER_DOMAIN = 'provider_lightning_address_domain';
export const HUBDB_PARTNER_DOMAIN = 'provider_domain';
export const HUBDB_PARTNER_NAME = 'partner_name';
export const HUBDB_PROVIDER_NAME = 'provider_name';
export const HUBDB_PARTNER_SHORT_DESC = 'partner_short_subtext';
export const HUBDB_PARTNER_LONG_DESC = 'partner_long_subtext';
export const HUBDB_PARTNER_LOGO = 'partner_logo';
export const HUBDB_PROVIDER_LOGO = 'provider_logo';
export const HUBDB_PARTNER_WEBSITE = 'partner_website';
export const HUBDB_REFERRAL_URL = 'referral_url';
// General
export const CUSTOM_PARTNER = 'CUSTOM';

export const CASHOUT_OPTIONS = {
  BINANCE: 'binance',
  CASH_APP: 'cash app',
  LN_ADDRESS: 'lnaddress',
};

export const injectedBitrefillJS = `
setInterval(() => {
  window.onmessage = function(e) {
    if (e.origin !== 'https://embed.bitrefill.com') {
      return;
    }
    window.ReactNativeWebView.postMessage(e.data)
    console.log(e.data)
  }
}, 100);
true; // FYI: this is required, or we'll sometimes get silent failures
`;

export const bitrefillRef = 'VKhfii0H';

export const BULLET_POINT = 'BULLET_POINT';

export const CASHOUT_GUIDE_IMAGE = 'CASHOUT_GUIDE_IMAGE';

export const CASHOUT_GUIDE_CTA = 'CASHOUT_GUIDE_CTA';

export enum CashoutType {
  Coinbase = 'coinbase',
  Kraken = 'kraken',
  Binance = 'binance',
  Bitfinex = 'bitfinex',
  CashApp = 'cash-app',
  Bitrefill = 'bitrefill',
  SuggestedApp = 'suggested-app',
  Bitnob = 'bitnob',
}

export const thirdyPartyCashoutGuide = {
  binance: [
    {
      type: BULLET_POINT,
      number: 1,
      copy: 'Tap "Deposit" in Binance',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: binance1,
    },
    {
      type: BULLET_POINT,
      number: 2,
      copy: 'Select Bitcoin > Lightning Network',
    },
    {
      type: BULLET_POINT,
      number: 3,
      copy: 'Fill in the amount you want to withdraw,\nthen "Copy Invoice Number"',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: binance2,
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Return to the ZBD App',
    },
    {
      type: BULLET_POINT,
      number: 5,
      copy: 'Tap "Paste and Continue"',
    },
    {
      type: CASHOUT_GUIDE_CTA,
      copy: 'Open Binance',
      url: 'https://www.binance.com/en/download',
    },
  ],
  cashApp: [
    {
      type: BULLET_POINT,
      number: 1,
      copy: 'Tap "Open Cash App" below',
    },
    {
      type: BULLET_POINT,
      number: 2,
      copy: 'Tap "Deposit bitcoin" in Cash App',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: cashAppImg1,
    },
    {
      type: BULLET_POINT,
      number: 3,
      copy: 'Copy your Lightning Network Address',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: cashAppImg2,
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Return to the ZBD App',
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Tap "Paste and Continue"',
    },
    {
      type: CASHOUT_GUIDE_CTA,
      copy: 'Open Cash App',
      url: 'https://cash.app/launch/bitcoin',
    },
  ],
  lnaddress: [
    {
      type: BULLET_POINT,
      number: 1,
      copy: 'Choose "Deposit", "Receive", "Request", or "Create Invoice", in the Bitcoin Lightning wallet of your choice',
    },
    {
      type: BULLET_POINT,
      number: 2,
      copy: 'Set the sats amount on the invoice (optional)',
    },
    {
      type: BULLET_POINT,
      number: 3,
      copy: 'Copy the invoice to your clipboard',
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Return to the ZBD App',
    },
    {
      type: BULLET_POINT,
      number: 5,
      copy: 'Tap "Paste and Continue"',
    },
  ],
  kraken: [
    {
      type: BULLET_POINT,
      number: 1,
      copy: 'On Kraken tap “Deposit” and choose Bitcoin',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: kraken1,
    },
    {
      type: BULLET_POINT,
      number: 2,
      copy: 'Select “Lightning” as the “Network”',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: kraken2,
    },
    {
      type: BULLET_POINT,
      number: 3,
      copy: 'Choose amount and copy invoice',
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Return to the ZBD App',
    },
    {
      type: BULLET_POINT,
      number: 5,
      copy: 'Tap "Paste and Continue"',
    },
  ],
  coinbase: [
    {
      type: BULLET_POINT,
      number: 1,
      copy: 'On Coinbase, under "My assets", choose Bitcoin and tap "Transfer", then "Receive crypto"',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: coinbase,
    },
    {
      type: BULLET_POINT,
      number: 2,
      copy: 'Select “Lightning” as the “Network”',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: coinbase2,
    },
    {
      type: BULLET_POINT,
      number: 3,
      copy: 'Choose amount and copy invoice',
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Return to the ZBD App',
    },
    {
      type: BULLET_POINT,
      number: 5,
      copy: 'Tap "Paste and Continue"',
    },
  ],
  [CashoutType.Bitfinex]: [
    {
      type: BULLET_POINT,
      number: 1,
      copy: 'Open Bitfinex wallet and choose Cryptocurrency deposit',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: bitfinex1,
    },
    {
      type: BULLET_POINT,
      number: 2,
      copy: 'Select “Lightning” as the “Network”',
    },
    {
      type: CASHOUT_GUIDE_IMAGE,
      source: bitfinex2,
    },
    {
      type: BULLET_POINT,
      number: 3,
      copy: 'Choose amount and copy invoice',
    },
    {
      type: BULLET_POINT,
      number: 4,
      copy: 'Return to the ZBD App',
    },
    {
      type: BULLET_POINT,
      number: 5,
      copy: 'Tap "Paste and Continue"',
    },
  ],
};

export const FIRST_CASH_OUT_STORAGE_KEY = 'first-cash-out-key';

export const CASHOUT_CARD = {
  [CashoutType.Kraken]: {
    title: 'Kraken',
    subtitle: 'Sell, trade, or store sats on Kraken',
    image: 'https://cdn.zbd.gg/ugc-uploads/edb195e9-1717429565051.png',
    type: CashoutType.Kraken,
    partner_lightning_address: null,
  },
  [CashoutType.Coinbase]: {
    title: 'Coinbase',
    subtitle: 'Sell, trade, or store sats on Coinbase',
    image: 'https://cdn.zbd.gg/ugc-uploads/08ba8bf0-1717429472928.png',
    type: CashoutType.Coinbase,
    partner_lightning_address: null,
  },
  [CashoutType.Bitfinex]: {
    title: 'Bitfinex',
    subtitle: 'Sell, trade, or store sats on Bitfinex',
    image: 'https://cdn.zbd.gg/ugc-uploads/08ba8bf0-1717429472928.png',
    type: CashoutType.Bitfinex,
    partner_lightning_address: null,
  },
  [CashoutType.CashApp]: {
    title: 'Cash App',
    subtitle: 'Spend sats anywhere with Cash App',
    image: 'https://cdn.zbd.gg/default/cashapp_logo.png',
    type: CashoutType.CashApp,
    partner_lightning_address: null,
  },
};
