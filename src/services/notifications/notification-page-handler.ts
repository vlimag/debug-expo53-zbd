import { Platform } from 'react-native';

// Constants
import { OPEN_APP_NOTIFICATIONS } from '../../constants/notification';
import { AFFILIATE_ROUTE, BITLABS_ROUTE, EARN_ROUTE, GAMING_ROUTE, WALLET_ROUTE } from '../../constants/routes';

// Services
import { navigate } from '../../router/navigation-service';
import { PLATFORM_ANDROID } from '../../constants/platform';
import { ADJOE_DEEPLINK, BITLABS_DEEPLINK, DAILY_QUEST_DEEPLINK } from '../../constants/deeplinking';

export const notificationOpenPageHandler = (data: Record<string, any>) => {
  const { open_page, open_tab } = data;

  if (!open_page && !open_tab) {
    return;
  }
  if (open_page)
    switch (open_page) {
      case OPEN_APP_NOTIFICATIONS.PAGES.adjoe:
        return navigate(Platform.OS === PLATFORM_ANDROID ? EARN_ROUTE : GAMING_ROUTE, {
          deeplink: ADJOE_DEEPLINK,
        });

      case OPEN_APP_NOTIFICATIONS.PAGES.bitlabs:
        return navigate(BITLABS_ROUTE, {
          deeplink: BITLABS_DEEPLINK,
        });

      case OPEN_APP_NOTIFICATIONS.PAGES.dailyPoll:
        return navigate(EARN_ROUTE, {
          deeplink: DAILY_QUEST_DEEPLINK,
        });

      case OPEN_APP_NOTIFICATIONS.PAGES.affiliate:
        return navigate(AFFILIATE_ROUTE);

      default:
        return null;
    }
  if (open_tab)
    switch (open_tab) {
      case OPEN_APP_NOTIFICATIONS.TAB.wallet:
        return navigate(WALLET_ROUTE);

      case OPEN_APP_NOTIFICATIONS.TAB.games:
        return navigate(GAMING_ROUTE);

      case OPEN_APP_NOTIFICATIONS.TAB.earn:
        return navigate(EARN_ROUTE);

      default:
        return null;
    }
};
