import React, { useEffect, useCallback, useMemo, memo } from 'react';
import styled from 'styled-components/native';
import { View } from 'react-native';
import { useSelector } from 'react-redux';

// Components
import { Spacer } from '../spacer';
import { EarnCard } from './earn-card';
import { EarnOutOfOrderCard } from './earn-out-of-order-card';
import { OnboardingQuestCard } from './quests/onboarding-adjoe/onboarding-quest-card';

// Hooks
import { useScreen } from '../../hooks/useScreen';

// Constants
import { ADJOE_TYPE, EarnTab } from '../../constants/earn';
import { EARN_CARD_WRAPPER_ID } from '../../constants/tests';

// Utils
import { trackEarnUnavailable } from '../../analytics/mixpanel/events';

// Selectors
import { selectFingerpringData } from '../../selectors/fingerprint';

// Hooks
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';
import { useOfferwallAction } from '../../hooks/useOfferwallAction';

// Types
import { OfferwallLocationEnum } from '../../types/earn';
import { OfferwallType } from '../../types/earn/common';
import { AdsConfig } from '../../types/api';

type Props = {
  adsConfig?: AdsConfig;
  adsError?: boolean;
  onRetry?: (canRetryFingerprint: boolean) => void;
  tab?: EarnTab;
  setEarnLoaded?: () => void;
};

const BottomWrapper = styled.View<{ $screenWidth: number }>`
  max-width: ${({ $screenWidth }) => $screenWidth}px;
`;

const EarnOutOfOrderWrapper = styled.View<{ $bottomMargin: boolean }>`
  margin-bottom: ${({ $bottomMargin }) => ($bottomMargin ? 20 : 0)}px;
  flex: 1;
`;

const _EarnAdsComponent = memo(({ adsConfig, adsError, onRetry, tab, setEarnLoaded }: Props) => {
  const { screenWidth } = useScreen();
  const { adgateData } = useLaunchDataAuth();
  const { mustRetryFingerprint } = useSelector(selectFingerpringData);

  const isActive = useMemo(() => adgateData?.data?.instantPayment?.isActive, [adgateData]);

  useEffect(() => {
    setEarnLoaded();
  }, []);

  const handleMsg = useCallback(() => {
    if (adsError) return 'failed_magneto_config';
  }, [adsError]);

  useEffect(() => {
    if (adsError) {
      trackEarnUnavailable({
        reason: handleMsg(),
      });
    }
  }, [adsError]);

  const showQuest = useMemo(
    () => tab === EarnTab.GAMES && !!adsConfig?.arcade?.some((offer) => offer.offerwall === ADJOE_TYPE),
    [adsConfig, tab]
  );

  const { handleClick } = useOfferwallAction({
    location: (() => {
      switch (tab) {
        case EarnTab.EARN:
          return OfferwallLocationEnum.Earn;
        case EarnTab.QUESTS:
          return OfferwallLocationEnum.Quest;
        default:
          return OfferwallLocationEnum.Arcade;
      }
    })(),
  });

  const handleEarnCard = useCallback(
    (option: OfferwallType, index: number) => {
      return (
        <EarnCard
          key={`earn-card-${index}`}
          type={option}
          isFirstCard={index === 0}
          index={index}
          tab={tab}
          onClickGamesCard={handleClick}
        />
      );
    },
    [tab]
  );

  const dataSourceToUse = useMemo(() => {
    switch (tab) {
      case EarnTab.EARN: {
        return adsConfig?.earn ?? [];
      }
      case EarnTab.QUESTS: {
        return adsConfig?.quests ?? [];
      }
      default: {
        return adsConfig?.arcade ?? [];
      }
    }
  }, [adsConfig, tab]);

  const earnCards = useMemo(() => {
    if (!adsConfig) return [];
    return dataSourceToUse.map((option, i) => handleEarnCard(option.offerwall, i + 1)).filter(Boolean); // Filter out any null components
  }, [adsConfig, isActive, tab, dataSourceToUse]);

  const MemoizedCard = useCallback(
    ({ card, i }: { card: any; i: number }) => (
      <View key={`earn-card-${i}`}>
        {card}
        {i !== earnCards.length - 1 && <Spacer verticalSpace={16} />}
      </View>
    ),
    [earnCards]
  );

  const BottomWrapperMemo = useCallback(
    ({ tab }: { tab: string }) => (
      <BottomWrapper $screenWidth={screenWidth} testID={EARN_CARD_WRAPPER_ID}>
        {adsConfig?.earn?.length > 0 ? (
          <>
            <Spacer />
            {earnCards.map((card, i) => (
              <MemoizedCard key={`earn-card-${i}`} card={card} i={i} />
            ))}
          </>
        ) : (
          <EarnOutOfOrderWrapper $bottomMargin={tab === 'earn'}>
            <EarnOutOfOrderCard onRetry={onRetry} />
          </EarnOutOfOrderWrapper>
        )}
      </BottomWrapper>
    ),
    [earnCards]
  );

  return adsError || mustRetryFingerprint ? (
    <EarnOutOfOrderWrapper $bottomMargin={tab === 'earn'}>
      <EarnOutOfOrderCard onRetry={onRetry} />
    </EarnOutOfOrderWrapper>
  ) : (
    <>
      {!!showQuest && <OnboardingQuestCard />}
      <BottomWrapperMemo tab={tab} />
    </>
  );
});

_EarnAdsComponent.displayName = 'EarnAdsComponent';

export const EarnAdsComponent = memo(_EarnAdsComponent);
