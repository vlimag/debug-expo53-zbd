import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

// Actions
import { showOfferwall } from '../../../actions/mixpanel-specifics';

// Services & Utils
import { launchAdjoePlaytime } from '../../../services/adjoe';

// Constants
import { PLATFORM_IOS } from '../../../constants/platform';
import { ADJOE_TYPE } from '../../../constants/earn';

// Hooks
import { useInitAdjoe } from '../../../hooks/useInitAdjoe';
import { useTrackUsagePrompt } from '../../../hooks/query/useTrackUsagePrompt';
import { usePreferences } from '../../../hooks/query/usePreferences';
import { usePromo } from '../../../hooks/earn-screen/usePromo';
import { useAppDispatch } from '../../../hooks/redux';

// Contexts
import { usePromptContext } from '../../../contexts/prompts';

// Types
import { PromptType } from '../../../types/prompts';
import { TrackOfferwallEarnCard } from '../../../types/analytics';

// Hook used in earn cards
const LOCATION = 'Earn Card';

export const useAdJoe = () => {
  const { shouldRenderPromo, onPromoFinished, promoData } = usePromo({
    type: ADJOE_TYPE,
    callingBackOnFinish: true,
  });
  const dispatch = useAppDispatch();
  const { setPromptWithDelay, currentPrompt } = usePromptContext();
  const [previousPrompt, setPreviousPrompt] = useState(PromptType.None);
  const { usagePrompt, incrementTrackUsageShowAmount } = useTrackUsagePrompt();
  const { preferences } = usePreferences();

  const initAdJoe = useInitAdjoe({ location: LOCATION });

  useEffect(() => {
    initAdJoe();
  }, []);

  useEffect(() => {
    if (currentPrompt === PromptType.None && previousPrompt === PromptType.Usage) {
      handleAdjoe({ isGaming: true });
    }
    setPreviousPrompt(currentPrompt);
  }, [currentPrompt]);

  const handleOnClick = async (params?: { isGaming?: boolean }) => {
    const { isGaming = true } = params || {};
    if (Platform.OS === PLATFORM_IOS) {
      await handleAdjoe({ isGaming });
      return;
    }
    setTimeout(incrementTrackUsageShowAmount, 500);
    if (usagePrompt) setPromptWithDelay(PromptType.Usage, 0);
    else await handleAdjoe({ isGaming });
  };

  const handleAdjoe = async ({ isGaming = true }: { isGaming?: boolean }) => {
    const successCallback = () =>
      dispatch(
        showOfferwall({
          earnCard: TrackOfferwallEarnCard.ADJOE,
        })
      );

    launchAdjoePlaytime?.({ successCallback, preferences, location: LOCATION, isGaming });
  };

  const handleOnFinishPromo = useCallback(() => onPromoFinished(), [onPromoFinished]);

  return {
    handleOnFinishPromo,
    handleOnClick,
    shouldRenderPromo,
    promoData,
  };
};
