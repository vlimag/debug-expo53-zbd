import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EventProviders } from '../constants/analytics';
import { selectAccountUserId } from '../selectors/account';
import { trackQuestClaimBonus, trackQuestGame1, trackQuestGame2, trackQuestGame3 } from '../analytics/mixpanel/events';
import { getVisitorData } from '../utils/get-visitor-data';

const ONBOARDING_QUEST_STATUS_KEY = 'onboarding-quest-status';
const ONBOARDING_QUEST_START = 'onboarding-quest-start';

// Custom hook for tracking onboarding quest completion
// We store the current completion status so as to only send the event once for each status update
export const useQuestTracking = (gamesCompleted?: number | null) => {
  const userId = useSelector(selectAccountUserId);
  useEffect(() => {
    const fetchAndSetCompletion = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(ONBOARDING_QUEST_STATUS_KEY);
        const storedCompletion = storedValue !== null ? parseInt(storedValue, 10) : null;
        // Update local state if the stored value is different from the current state

        if (storedCompletion === null) return;
        if (gamesCompleted !== 0 && !gamesCompleted) return;
        if (storedCompletion === gamesCompleted) return;

        if (gamesCompleted >= 1 && gamesCompleted <= 3) {
          const { visitorId } = await getVisitorData();

          const analyticsProps = {
            zbd_user_id: userId,
            visitor_id: visitorId,
            analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase, EventProviders.MixPanel],
          };
          switch (gamesCompleted) {
            case 1:
              trackQuestGame1(analyticsProps);
              break;
            case 2:
              trackQuestGame2(analyticsProps);
              break;
            case 3:
              trackQuestGame3(analyticsProps);
              break;
            default:
              break;
          }
          await AsyncStorage.setItem(ONBOARDING_QUEST_STATUS_KEY, gamesCompleted.toString());
        }
      } catch (error) {
        console.error('Error accessing onboarding quest completion status:', error);
      }
    };

    fetchAndSetCompletion();
  }, [gamesCompleted]);

  const startQuest = async () => {
    const storedStart = await AsyncStorage.getItem(ONBOARDING_QUEST_START);
    if (storedStart) return;

    await AsyncStorage.setItem(ONBOARDING_QUEST_START, 'true');
  };

  const endQuest = async (bonusAmount: number) => {
    const { visitorId } = await getVisitorData();

    trackQuestClaimBonus({
      zbd_user_id: userId,
      visitor_id: visitorId,
      bonus_amount: bonusAmount,
      analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase, EventProviders.MixPanel],
    });
  };

  return { startQuest, endQuest };
};
