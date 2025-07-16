import { images as accImages } from './images';

export const BIPA_TYPE = 'BIPA';

export const BITNOB_TYPE = 'BITNOB';

export const partnerArray = [
  {
    id: 1,
    type: BIPA_TYPE,
    name: 'Bipa',
    domain: 'bipa.app',
    carouselTitle: 'LINK TO BIPA',
    carouselDescription: 'Turn sats into Brazilian reals and\ntransfer to your bank instantly!',
    carouselImage: accImages.bipaLogo,
    image: accImages.bipaLogo2,
  },
];

export const amountOptions = [
  [
    {
      id: 1,
      label: '100 sats',
      value: '100000',
    },
    {
      id: 2,
      label: '250 sats',
      value: '250000',
    },
    {
      id: 3,
      label: '500 sats',
      value: '500000',
    },
  ],
  [
    {
      id: 4,
      label: '1,000 sats',
      value: '1000000',
    },
    {
      id: 5,
      label: '5,000 sats',
      value: '5000000',
    },
    {
      id: 6,
      label: 'Custom',
      value: '',
    },
  ],
];

export const PATCH_OP = 'patch';

export const CREATE_OP = 'create';

export const CUSTOM_LN_ADDRESS = 'CUSTOM_LN_ADDRESS';

export const ALLOWED_SUGGESTED_PARTNERS = ['FOUNTAIN', 'BIPA', 'BOTTLEPAY', 'POUCH', 'BITNOB'];

export const ALLOWED_KNOWN_PROVIDERS = [
  'ALBY',
  'GEYSER',
  'STACKER_NEWS',
  'STARBACKR',
  'WALLET_OF_SATOSHI',
  'GETMASH',
  'LN_TIPS',
  'SPARK_WALLET', // We need these CUSTOM types to be able to differentiate between whether the user
  // added the integration first-party (one only address allowed) vs the CUSTOM LN address
  // integration / linkage
  'BIPA_CUSTOM',
  'COINCORNER_CUSTOM',
  'FOUNTAIN_CUSTOM',
  'POUCH_CUSTOM',
  'BITNOB_CUSTOM',
  'STRIKE_CUSTOM',
  'BOTTLEPAY_CUSTOM',
  'BITREFILL_CUSTOM',
];
