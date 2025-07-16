// Earn
import earnDark from '../assets/images/icons/bottomnav/earn-dark.png';
import earnLight from '../assets/images/icons/bottomnav/earn-light.png';
import earnDarkActive from '../assets/images/icons/bottomnav/earn-dark-active.png';
import earnLightActive from '../assets/images/icons/bottomnav/earn-light-active.png';

// Gaming
import gamesLight from '../assets/images/icons/bottomnav/games-light.png';
import gamesDark from '../assets/images/icons/bottomnav/games-dark.png';
import gamesLightActive from '../assets/images/icons/bottomnav/games-light-active.png';
import gamesDarkActive from '../assets/images/icons/bottomnav/games-dark-active.png';

// Social
import socialDark from '../assets/images/icons/bottomnav/social-dark.png';
import socialLight from '../assets/images/icons/bottomnav/social-light.png';
import socialDarkActive from '../assets/images/icons/bottomnav/social-dark-active.png';
import socialLightActive from '../assets/images/icons/bottomnav/social-light-active.png';

// Activity
import activityLight from '../assets/images/icons/bottomnav/activity-light.png';
import activityLightActive from '../assets/images/icons/bottomnav/activity-light-active.png';
import activityDark from '../assets/images/icons/bottomnav/activity-dark.png';
import activityDarkActive from '../assets/images/icons/bottomnav/activity-dark-active.png';

// Quests
import questsLight from '../assets/images/icons/bottomnav/quests-light.png';
import questsLightActive from '../assets/images/icons/bottomnav/quests-light-active.png';
import questsDark from '../assets/images/icons/bottomnav/quests-dark.png';
import questsDarkActive from '../assets/images/icons/bottomnav/quests-dark-active.png';

// Wallet
import btcLight from '../assets/images/icons/bottomnav/btc-light.png';
import btcLightActive from '../assets/images/icons/bottomnav/btc-light-active.png';
import btcDark from '../assets/images/icons/bottomnav/btc-dark.png';
import btcDarkActive from '../assets/images/icons/bottomnav/btc-dark-active.png';

// Constants
import {
  GAMING_ROUTE,
  EARN_ROUTE,
  HOME_TAB_ROUTE,
  BLOG_ROUTE,
  WALLET_ROUTE,
  ACTIVITY_ROUTE,
  QUESTS_TAB_ROUTE,
} from './routes';
import { DARK_THEME, LIGHT_THEME } from './themes';
import { colors } from '../theme';

export const NEW_BUTTONS_KEY = 'NEW_BUTTONS_KEY';

export const newIconRoutes = {
  EARN_ROUTE: colors.lime,
  GAMING_ROUTE: colors.yellow4,
};

export const PAY_RECEIVE_TAB_ACTION = 'PAY_RECEIVE_TAB_ACTION';

export const Z_TITLE = 'Z';

const ACTIVE = 'active';
const INACTIVE = 'inactive';

export const tabIcons = {
  [HOME_TAB_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: socialDarkActive,
      [INACTIVE]: socialDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: socialLightActive,
      [INACTIVE]: socialLight,
    },
    label: 'Home',
  },
  [EARN_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: earnDarkActive,
      [INACTIVE]: earnDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: earnLightActive,
      [INACTIVE]: earnLight,
    },
    label: 'Earn',
  },
  [GAMING_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: gamesDarkActive,
      [INACTIVE]: gamesDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: gamesLightActive,
      [INACTIVE]: gamesLight,
    },
    label: 'Games',
  },
  [BLOG_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: gamesDarkActive,
      [INACTIVE]: gamesDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: gamesLightActive,
      [INACTIVE]: gamesLight,
    },
    label: 'Blog',
  },
  [ACTIVITY_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: activityDarkActive,
      [INACTIVE]: activityDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: activityLightActive,
      [INACTIVE]: activityLight,
    },
    label: 'Activity',
  },
  [QUESTS_TAB_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: questsDarkActive,
      [INACTIVE]: questsDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: questsLightActive,
      [INACTIVE]: questsLight,
    },
    label: 'Quests',
  },
  [WALLET_ROUTE]: {
    [DARK_THEME]: {
      [ACTIVE]: btcDarkActive,
      [INACTIVE]: btcDark,
    },
    [LIGHT_THEME]: {
      [ACTIVE]: btcLightActive,
      [INACTIVE]: btcLight,
    },
    label: 'Wallet',
  },
};
