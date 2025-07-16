// Assets
import tropheImg from '../assets/images/earn/onboarding-quest-claimed.png';
import expiredImg from '../assets/images/earn/expired-quest.png';

export const onboardingResultsStatuses = {
  ACTIVE_QUALIFIED: 'active_qualified',
  EXPIRED_DISQUALIFIED: 'expired_disqualified',
  COMPLETED_UNCLAIMED: 'completed_unclaimed',
  ACTIVE: 'active',
};

export const onboardingQuestTypes = {
  ADJOE_ANDROID: 'adjoe_android',
  ADJOE_IOS: 'adjoe_ios',
  BITLABS: 'bitlabs',
  SDK_REWARDS: 'SDK_REWARDS',
};

export const ALLOWED_QUEST_TYPES = [
  onboardingQuestTypes.ADJOE_ANDROID,
  onboardingQuestTypes.ADJOE_IOS,
  onboardingQuestTypes.SDK_REWARDS,
];

export const COLOR_ANIMATION_DURATION_MS = 500;

export const QUEST_MODAL_CONFIG = {
  ADJOE: {
    TITLE: 'Playtime Quest:\nCompleted!',
    IMAGE: tropheImg,
    SUBTITLE: 'You earned',
    SUBTITLE_POSTFIX: 'sats!',
    SUB_DESC: '',
  },
  ARCADE_CLAIMED: {
    TITLE: 'Arcade Quest:\nCompleted!',
    IMAGE: tropheImg,
    SUBTITLE: 'You earned',
    SUBTITLE_POSTFIX: 'sats!',
    SUB_DESC: 'Start another Arcade Quest\nand earn even more!',
  },
  ARCADE_EXPIRED: {
    TITLE: 'Arcade Quest:\nExpired!',
    IMAGE: expiredImg,
    SUBTITLE: "You didn't play",
    SUBTITLE_POSTFIX: 'new games :(',
    SUB_DESC: 'Start another Arcade Quest\nand try again!',
  },
};
