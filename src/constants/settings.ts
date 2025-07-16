/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Utils
import { navigate } from '../router/navigation-service';

// Constants
import images from '../theme/images';
import { ICONS, REMIX } from './icons';
import {
  LIGHTNING_LINKING_ROUTE,
  APPLICATION_INFO_ROUTE,
  BITSTAMP_ACCOUNTS_ROUTE,
  CONNECTED_APPS_ROUTE,
  GEOLIST_ROUTE,
  CURRENT_WALLET_LIMITS,
  MORE_SETTINGS_ROUTE,
  PERSONAL_SETTINGS_ROUTE,
  SECURITY_SETTINGS_ROUTE,
  SUPPORT_ROUTE,
  WEB_VIEW_ROUTE,
  CHANGE_GAMERTAG,
  ZBD_GG_SETTINGS_ROUTE,
  SIMPLE_MENU,
  STATEMENTS_ROUTE,
} from './routes';
import { ZBD_BITCOIN_ON_ZBD, ZBD_CONFLICT_OF_INTEREST, ZBD_PRIVACY, ZBD_RISK_WARNING, ZBD_TERMS } from './app-links';

// Assets
import tiktok from '../assets/images/socials/tiktok.png';
import x from '../assets/images/socials/x.png';
import ig from '../assets/images/socials/instagram.png';
import web from '../assets/images/socials/web.png';
import youtube from '../assets/images/socials/youtube.png';

// Utils
export const WEBSITE_URL = 'https://zebedee.io';

export const ZBD_GG_URL = 'https://zbd.gg';

export const TELEGRAM_URL = 'https://t.me/zebedeeio';

export const TWITTER_URL = 'https://twitter.com/zbdapp';

export const X_URL = 'https://x.com/zbdapp';

export const IG_URL = 'https://instagram.com/zbdapp';

export const DISCORD_URL = 'https://zbd.one/discord';

export const YOUTUBE_URL = 'https://www.youtube.com/c/ZEBEDEEPlaygamesforBitcoin';

export const TIKTOK_URL = 'https://tiktok.com/@zbdapp';

export const SUPPORT_URL = 'https://zbd.one/help';

export const CURRENCY_SETTING_ID = 1;

export const bitstampSettings = {
  iconName: ICONS.LAYERS,
  label: 'Bitstamp',
  route: BITSTAMP_ACCOUNTS_ROUTE,
  params: undefined,
};

export const giftSettings = {
  imageIcon: {
    dark: images.giftDark,
    light: images.giftLight,
  },
  label: 'Gift Cards',
};

export const accountRoutes = [
  {
    iconName: ICONS.USER,
    label: 'Gamertag',
    route: CHANGE_GAMERTAG,
    description: 'Change your Gamertag and Lightning Address.',
    onPress: () => navigate(CHANGE_GAMERTAG),
  },
  {
    iconName: ICONS.RMX_PROFILE,
    iconType: REMIX,
    label: 'Personal',
    route: PERSONAL_SETTINGS_ROUTE,
    description: 'Name, email, and identify verification status.',
  },
  {
    iconName: ICONS.SHIELD,
    label: 'Security',
    route: SECURITY_SETTINGS_ROUTE,
    description: 'Two-factor and spending action verification.',
  },
  {
    iconName: ICONS.RMX_STACK,
    label: 'Connected Apps',
    route: CONNECTED_APPS_ROUTE,
    iconType: REMIX,
    description: "Manage app you've signed into with your ZBD account.",
  },
];

export const walletSettingsRoutes = [
  {
    iconName: ICONS.RMX_COIN,
    iconType: REMIX,
    label: 'Currency',
    route: GEOLIST_ROUTE,
    description: 'Set your default fiat currency.',
    routeParams: {
      isCurrency: true,
    },
  },
  {
    iconName: ICONS.RMX_WALLET,
    iconType: REMIX,
    label: 'Wallet Limits',
    route: CURRENT_WALLET_LIMITS,
    description: 'View daily usage limits, transaction size limits, and wallet balance limits.',
  },
];

export const settingsRoutes = [
  {
    iconName: ICONS.USER,
    label: 'Account',
    description: 'Update your personal, security and notification settings.',
    keepDrawer: true,
    route: SIMPLE_MENU,
    routeParams: {
      title: 'Account',
      items: accountRoutes,
    },
  },
  {
    iconName: ICONS.RMX_WALLET,
    iconType: REMIX,
    label: 'Wallet',
    description: 'Two-factor and spending action verification.',
    keepDrawer: true,
    route: SIMPLE_MENU,
    routeParams: {
      title: 'Wallet',
      items: walletSettingsRoutes,
    },
  },
  {
    iconName: ICONS.RMX_IMAGE,
    label: 'Theme',
    route: MORE_SETTINGS_ROUTE,
    iconType: REMIX,
    description: 'Change the app theme.',
  },
];

export const supportSettingsRoutes = [
  {
    iconType: REMIX,
    iconName: ICONS.RMX_QUESTION,
    label: 'Help & Support',
    route: SUPPORT_ROUTE,
    description: 'Get help with an issue.',
  },
  {
    iconType: REMIX,
    iconName: ICONS.RMX_APPS,
    label: 'App Information',
    route: APPLICATION_INFO_ROUTE,
    description: 'Details about the ZBD app.',
  },
  {
    iconType: REMIX,
    redirect: true,
    iconName: ICONS.RMX_FILE,
    label: 'Terms & Conditions',
    onPress: () =>
      navigate(WEB_VIEW_ROUTE, {
        uri: ZBD_TERMS,
      }),
  },
  {
    iconType: REMIX,
    redirect: true,
    iconName: ICONS.RMX_FILE,
    label: 'Privacy Policy',
    onPress: () =>
      navigate(WEB_VIEW_ROUTE, {
        uri: ZBD_PRIVACY,
      }),
  },
  {
    iconType: REMIX,
    redirect: true,
    iconName: ICONS.RMX_FILE,
    label: 'Conflicts of interest',
    onPress: () =>
      navigate(WEB_VIEW_ROUTE, {
        uri: ZBD_CONFLICT_OF_INTEREST,
      }),
  },
  {
    iconType: REMIX,
    redirect: true,
    iconName: ICONS.RMX_FILE,
    label: 'Bitcoin on ZBD',
    onPress: () =>
      navigate(WEB_VIEW_ROUTE, {
        uri: ZBD_BITCOIN_ON_ZBD,
      }),
  },
  {
    iconType: REMIX,
    redirect: true,
    iconName: ICONS.RMX_FILE,
    label: 'Risk Warning',
    onPress: () =>
      navigate(WEB_VIEW_ROUTE, {
        uri: ZBD_RISK_WARNING,
      }),
  },
];

export const CONDITIONAL_MENU_ITEMS = {
  STATEMENTS: {
    iconName: ICONS.RMX_FILE,
    label: 'Statements',
    iconType: REMIX,
    description: 'View your monthly account statement.',
    route: STATEMENTS_ROUTE,
  },
  PUBLIC_PROFILE_PAGE: {
    iconName: ICONS.RMX_GLOBAL,
    label: 'Public Profile Page',
    route: ZBD_GG_SETTINGS_ROUTE,
    iconType: REMIX,
    description: 'Customize your public zbd.gg page.',
  },
  LINKED_LIGHTNING_ADDRESS: {
    iconName: ICONS.RMX_LINK,
    iconType: REMIX,
    label: 'Linked Lightning Address',
    route: LIGHTNING_LINKING_ROUTE,
    emailVerificationRequired: true,
    description: 'Manage your linked Lightning Addresses for cashing out.',
  },
};

export const secondaryRoutes = [
  {
    iconName: ICONS.PLUS_CIRCLE,
    label: 'Wallet Limits',
    route: CURRENT_WALLET_LIMITS,
  },
  {
    iconName: ICONS.HELP_CIRCLE,
    label: 'Help & Support',
    route: SUPPORT_ROUTE,
  },
  {
    iconName: ICONS.INFO,
    label: 'App Information',
    route: APPLICATION_INFO_ROUTE,
  },
];

export const PushNotificationsTypes = {
  ANNOUNCEMENTS: 'pn_is_ann_enabled',
  DAILY_POLL: 'pn_is_daily_poll_enabled',
};

export const PushNotificationsTypesPut = {
  [PushNotificationsTypes.ANNOUNCEMENTS]: 'pnIsAnnEnabled',
  [PushNotificationsTypes.DAILY_POLL]: 'pnIsDailyPollEnabled',
};

export const PUSH_NOTIFICATIONS_DEFAULT = {
  [PushNotificationsTypes.ANNOUNCEMENTS]: true,
  [PushNotificationsTypes.DAILY_POLL]: false,
};

export const PUSH_NOTIFICATIONS = {
  pageTitle: 'Push Notifications',
  settings: [
    {
      label: 'From ZBD',
      noLabelTextTransform: true,
      entries: [
        {
          title: 'Announcements',
          description: 'Updates when new features and games drop',
          key: PushNotificationsTypes.ANNOUNCEMENTS,
        },
        {
          title: 'Daily Poll',
          description: 'A new poll has been posted',
          key: PushNotificationsTypes.DAILY_POLL,
        },
      ],
    },
  ],
};

export const FOOTER_LINKS = [
  {
    iconSource: youtube,
    url: YOUTUBE_URL,
  },
  {
    iconSource: tiktok,
    url: TIKTOK_URL,
  },
  {
    iconSource: ig,
    url: IG_URL,
  },
  {
    iconSource: x,
    url: X_URL,
  },
  {
    iconSource: web,
    url: ZBD_GG_URL,
  },
];

export const DRAWER_WIDTH_PERCENTAGE = 88;
