import { View } from 'react-native';
import React, { memo, useCallback, useEffect, useRef, useState, useMemo } from 'react';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScrollView } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import moment from 'moment-timezone';

// Components
import { TimeLeftCard } from '../time-left-card';
import { AnimatedTouchable } from '../animated-touchable';
import { AutoResizeRemoteImage } from '../image/dynamic-remote-image';
import { BoldLabel } from '../atoms/styled-atoms/styled';
import { MagicButton } from '../atoms/buttons/magic-button';

// Constants
import { colors, spacing, typo } from '../../theme';
import { EarnTab, PLAYTIME_QUEST_TYPE, SURVEYS_TYPE, TAP_TYPE } from '../../constants/earn';
import { EventProviders } from '../../constants/analytics';
import { EU_TERMS_AND_CONDITIONS_ROUTE } from '../../constants/routes';
import { ICONS } from '../../constants/icons';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import { useAds } from '../../hooks/query/useAds';
import { useOnboardingQuest } from '../../hooks/query/useOnboardingQuest';
import { useTapResearch } from '../../providers/tap-research-provider';
import { useOfferwallAction } from '../../hooks/useOfferwallAction';

// Analytics
import {
  HighValueClickType,
  trackAppHighValueClickHelper,
  trackForYouImpression,
} from '../../analytics/mixpanel/events';

// Types
import { OfferwallLocationEnum } from '../../types/earn';
import { EarnConfigType } from '../../types/api';

// Utils
import { getEuTermsDeclined } from '../../utils/compliance';
import { navigate } from '../../router/navigation-service';

// Selectors
import { selectOutstandingDisclosures } from '../../selectors/account';
import { selectHasDeclinedEuTerms } from '../../selectors/compliance';

// Extended type for compliance card
type ExtendedEarnConfigType = EarnConfigType & {
  is_compliance_card?: boolean;
  due_date?: string;
};

const Card = styled(AnimatedTouchable)<{ $isFirst: boolean; $isLast: boolean }>`
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  margin-left: ${({ $isFirst }) => ($isFirst ? spacing.base * 3 : 0)}px;
  margin-right: ${({ $isLast }) => ($isLast ? spacing.base * 3 : 0)}px;
`;

const PlaceholderWrapper = styled(Animated.View)<{ $isFirst: boolean; $isLast: boolean; $screenWidth: number }>`
  border-radius: 12px;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
  margin-left: ${spacing.base * 3}px;
  height: 140px;
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)<{ $isLast: boolean }>`
  top: 0px;
  right: ${({ $isLast }) => ($isLast ? spacing.base * 5 : spacing.base * 2)}px;
  height: 17px;
`;

const ComplianceWarningCard = styled(LinearGradient)<{
  $isFirst: boolean;
  $isLast: boolean;
  $screenWidth: number;
  $height?: number;
}>`
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
  height: ${({ $height }) => $height || 140}px;
  border-radius: 12px;
  padding: ${spacing.base * 2}px;
  margin-left: ${({ $isFirst }) => ($isFirst ? spacing.base * 3 : 0)}px;
  margin-right: ${({ $isLast }) => ($isLast ? spacing.base * 3 : 0)}px;
  justify-content: center;
  align-items: flex-start;
`;

const WarningContent = styled.View`
  flex: 1;
  justify-content: center;
`;

const WarningTitle = styled(BoldLabel)`
  color: ${colors.white};
  font-size: ${typo.size.medium2}px;
  font-weight: bold;
  margin-bottom: ${spacing.base}px;
  line-height: 24px;
`;

const MemoizedCard = memo(
  ({
    isFirst,
    isLast,
    onPress,
    imageUrl,
  }: {
    isFirst: boolean;
    isLast: boolean;
    onPress: () => void;
    imageUrl: string;
  }) => {
    const { screenWidth } = useScreen();
    const MiddleImg = useCallback(() => {
      return !!imageUrl && <AutoResizeRemoteImage imageUrl={imageUrl} width={screenWidth - spacing.base * 10} />;
    }, [imageUrl]);
    return (
      <Card $isFirst={isFirst} $isLast={isLast} onPress={onPress} activeOpacity={1}>
        <MiddleImg />
      </Card>
    );
  }
);

const OutterCardMemo = memo(
  ({
    item,
    index,
    filteredData,
    onMeasured,
    cardHeight,
  }: {
    item: ExtendedEarnConfigType;
    index: number;
    filteredData: ExtendedEarnConfigType[];
    onMeasured?: (h: number) => void;
    cardHeight?: number | null;
  }) => {
    const { handleClick } = useOfferwallAction({ location: OfferwallLocationEnum.ForYouSection });

    const isPromo = useMemo(
      () => (item: ExtendedEarnConfigType) =>
        item.promo_data
          ? moment.utc().isBetween(moment.utc(item.promo_data.start_date), moment.utc(item.promo_data.end_date))
          : false,
      [item.promo_data]
    );

    const TimeLeftBadge = useCallback(({ endDateTime, isLast }: { endDateTime: string; isLast: boolean }) => {
      if (!endDateTime) return null;
      const endTimeUtc = moment.utc(endDateTime);
      const now = moment.utc();
      const monthsOfDifference = endTimeUtc.diff(now, 'months');

      return (
        <TimeLeftCardWrapper
          $isLast={isLast}
          endDate={endTimeUtc.toDate()}
          small
          suffixText=" left"
          permanent={monthsOfDifference >= 24}
        />
      );
    }, []);

    const handleImage = useCallback(
      (item: ExtendedEarnConfigType) => {
        if (item.card_graphic_url && isPromo(item)) {
          return item.promo_data?.for_you_graphic_url ?? item.card_graphic_url;
        }
        return item.card_graphic_url;
      },
      [isPromo]
    );

    const isFirst = index === 0;
    const isLast = index === filteredData.length - 1;

    const handleClickCallback = useCallback(() => {
      trackAppHighValueClickHelper({
        tab: EarnTab.HOME,
        feature: HighValueClickType.ForYou,
        feature_detail: item.offerwall as string,
        is_promo: isPromo(item),
        order: item.order,
      });

      handleClick({
        type: item.offerwall,
        custom_open_url: item.custom_open_url,
        custom_open_external: item.is_leaving_app,
      });
    }, [item, handleClick, isPromo]);

    return (
      <Animated.View
        style={{ paddingTop: spacing.base }}
        entering={FadeIn.duration(1000)}
        key={`${item.offerwall}-${index}`}
        onLayout={(e) => {
          if (!cardHeight) {
            onMeasured?.(e.nativeEvent.layout.height - spacing.base * 2);
          }
        }}
      >
        <MemoizedCard isFirst={isFirst} isLast={isLast} onPress={handleClickCallback} imageUrl={handleImage(item)} />
        {isPromo(item) && <TimeLeftBadge endDateTime={item.promo_data?.end_date} isLast={isLast} />}
      </Animated.View>
    );
  }
);

const ComplianceWarningCardComponent = memo(
  ({
    isFirst,
    isLast,
    dueDate,
    screenWidth,
    cardHeight,
  }: {
    isFirst: boolean;
    isLast: boolean;
    dueDate?: string;
    screenWidth?: number;
    cardHeight?: number | null;
  }) => {
    const handlePress = useCallback(() => {
      navigate(EU_TERMS_AND_CONDITIONS_ROUTE, {
        isDeclined: true,
        deadlineDate: dueDate,
      });
    }, [dueDate]);

    const formattedDate = useMemo(() => {
      if (!dueDate) return '';
      return moment(dueDate).format('MMMM DD, YYYY');
    }, [dueDate]);

    return (
      <AnimatedTouchable style={{ paddingTop: spacing.base }} onPress={() => navigate(EU_TERMS_AND_CONDITIONS_ROUTE)}>
        <ComplianceWarningCard
          $screenWidth={screenWidth}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          $height={cardHeight}
          colors={['#F23901', '#F7BF42']}
          $isFirst={isFirst}
          $isLast={isLast}
          onPress={handlePress}
          activeOpacity={0.8}
        >
          <WarningContent>
            <WarningTitle>
              ⚠️ You must accept the new terms and conditions{formattedDate ? ` before ${formattedDate}` : ''}.
            </WarningTitle>
            <MagicButton
              label="View Terms"
              onPress={() => navigate(EU_TERMS_AND_CONDITIONS_ROUTE)}
              iconName={ICONS.ARROW_RIGHT}
              iconBg={colors.lime}
              wrapperStyle={{
                backgroundColor: colors.white,
                width: 125,
                height: 32,
              }}
              padding={0}
              labelStyle={{ lineHeight: typo.size.medium2 }}
            />
          </WarningContent>
        </ComplianceWarningCard>
      </AnimatedTouchable>
    );
  }
);

export const ForYouSection = memo(() => {
  const { screenWidth } = useScreen();
  const { data: adsConfig, isLoading } = useAds();
  const { surveys } = adsConfig || {};
  const scrollViewRef = useRef(null);
  const [filteredData, setFilteredData] = useState<ExtendedEarnConfigType[]>([]);
  const [innerFetching, setInnerFetching] = useState(true);
  const [cardHeight, setCardHeight] = useState<number | null>(null);
  const { data: questData } = useOnboardingQuest({ options: { enabled: false } });
  const { placement } = useTapResearch();
  const hasTrackedImpression = useRef(false);
  const outstandingDisclosures = useSelector(selectOutstandingDisclosures);
  const hasDeclinedEuTerms = useSelector(selectHasDeclinedEuTerms);

  useEffect(() => {
    setTimeout(() => {
      setInnerFetching(isLoading);
    }, 300);
  }, [isLoading]);

  useEffect(() => {
    const handleFilteredData = async () => {
      const shouldFilterQuest = () => !questData?.quests?.length;
      const shouldFilterTap = () => !placement;
      const filterQuest = (item: ExtendedEarnConfigType) =>
        shouldFilterQuest() ? !(item.offerwall === PLAYTIME_QUEST_TYPE) : true;
      const filterTap = (item: ExtendedEarnConfigType) => (shouldFilterTap() ? !(item.offerwall === TAP_TYPE) : true);
      const filterSurveys = (item: ExtendedEarnConfigType) => {
        if (item.offerwall === SURVEYS_TYPE) return !!surveys?.length;
        return true;
      };
      const filterWithImg = (item: ExtendedEarnConfigType) =>
        item.card_graphic_url || item.promo_data?.for_you_graphic_url;
      const forYouCards: ExtendedEarnConfigType[] =
        (adsConfig.for_you || [])?.filter(filterQuest).filter(filterTap).filter(filterSurveys).filter(filterWithImg) ??
        [];

      // Add compliance warning card if user declined terms AND there are outstanding disclosures
      const hasDeclined = await getEuTermsDeclined();
      const hasOutstandingDisclosures = outstandingDisclosures && outstandingDisclosures.length > 0;

      if ((hasDeclined || hasDeclinedEuTerms) && hasOutstandingDisclosures) {
        forYouCards.unshift({
          is_compliance_card: true,
          due_date: outstandingDisclosures[0]?.due_date,
        } as ExtendedEarnConfigType);
      }

      setFilteredData(forYouCards);
    };
    handleFilteredData();
  }, [
    questData?.quests,
    adsConfig?.surveys,
    adsConfig?.for_you,
    placement,
    surveys,
    outstandingDisclosures,
    hasDeclinedEuTerms,
  ]);

  // Track wallet For You impressions
  useEffect(() => {
    if (!innerFetching && filteredData.length > 0 && !hasTrackedImpression.current) {
      const positionData: Record<string, string> = {};

      filteredData.slice(0, 5).forEach((item, index) => {
        positionData[`position_${index + 1}`] = item.offerwall || 'compliance_card';
      });

      trackForYouImpression({
        ...positionData,
        is_for_you_shown: true,
        analyticsTargets: [EventProviders.MixPanel],
      });

      hasTrackedImpression.current = true;
    }
  }, [innerFetching, filteredData]);

  return (
    (!!filteredData?.length || innerFetching) && (
      <View>
        <ScrollView
          ref={scrollViewRef}
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          horizontal
          decelerationRate="fast"
          snapToInterval={screenWidth - spacing.base * 10}
          contentContainerStyle={{
            gap: spacing.base * 2,
            minHeight: 140,
          }}
          scrollEventThrottle={16}
        >
          {filteredData.map((item, index) =>
            item.is_compliance_card ? (
              <ComplianceWarningCardComponent
                key={`compliance-card-${index}`}
                screenWidth={screenWidth}
                isFirst={index === 0}
                isLast={index === filteredData.length - 1}
                dueDate={item.due_date}
                cardHeight={cardHeight}
              />
            ) : (
              <OutterCardMemo
                key={`${item.offerwall}-${index}`}
                item={item}
                index={index}
                filteredData={filteredData}
                onMeasured={setCardHeight}
                cardHeight={cardHeight}
              />
            )
          )}
          {innerFetching && (
            <PlaceholderWrapper $screenWidth={screenWidth} entering={FadeIn} exiting={FadeOut.duration(1000)}>
              <SkeletonPlaceholder speed={1000} backgroundColor={colors.gray}>
                <SkeletonPlaceholder.Item width="100%" height="100%" borderRadius={10} opacity={0.3} />
              </SkeletonPlaceholder>
            </PlaceholderWrapper>
          )}
        </ScrollView>
      </View>
    )
  );
});
