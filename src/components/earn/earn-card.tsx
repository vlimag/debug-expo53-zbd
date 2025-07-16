import React, { memo, useCallback, useMemo, useState, CSSProperties } from 'react';
import styled, { css } from 'styled-components/native';
import { FadeInDown } from 'react-native-reanimated';
import { useTheme } from 'styled-components';
import LottieView from 'lottie-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Platform, StyleProp, TextStyle, View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

// Components
import { Button } from '../atoms/button';
import { NoEarnCard } from '../no-earn-card';
import { TimeLeftCard } from '../time-left-card';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';
import { AutoResizeLocalImage } from '../image/dynamic-local-image';
import { ContestCard } from '../contest-card';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import { Icon } from '../icon';
import { AnimatedTouchable } from '../animated-touchable';

// Constants
import { colors, icons, typo, vars } from '../../theme';
import { BANNER_SECTION_ID } from '../../constants/tests';
import { DARK_THEME } from '../../constants/themes';
import { ICONS, REMIX } from '../../constants/icons';
import { PLATFORM_IOS } from '../../constants/platform';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { spacing } from '../../theme/spacing';
import {
  BITLABS_TYPE,
  CPX_TYPE,
  EarnTab,
  PRIME_TYPE,
  TAP_RESEARCH_CTA_TITLE,
  TAP_TYPE,
  ZBD_OFFERS_TYPE,
} from '../../constants/earn';
import { EARN_OFFERWALL_SECONDARY_PROPS } from '../../constants/earn-config';
import { RESIZE_CONTAIN } from '../../constants/image';

// Types
import { OfferwallType } from '../../types/earn/common';
import { TrackOfferwallEarnCard } from '../../types/analytics';
import { OfferwallActionType } from '../../types/earn';
import { EarnConfigBadgeEnum, EarnConfigCardTypeEnum, EarnConfigType } from '../../types/api';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { usePromo } from '../../hooks/earn-screen/usePromo';
import { useTapResearch } from '../../providers/tap-research-provider';
import { useAds } from '../../hooks/query/useAds';

// Assets
import bitcoinSideways from '../../assets/images/bitcoin-sideways.png';
import star from '../../assets/images/earn/star.png';
import controller from '../../assets/images/earn/adjoe/controller.png';

// Actions
import { showOfferwall } from '../../actions/mixpanel-specifics';

// Utils
import { convertBetweenTypeAndAnalyticsProvider } from '../../utils/earn';
import { formatDateUserFriendlyV2 } from '../../utils/datetime';
import { getOfferwallCtaButtonTestId } from '../../utils/tests';

// Analytics
import { trackAppHighValueClickHelper } from '../../analytics/mixpanel/events';

const MainWrapper = styled(View)<{ $hasPromo?: boolean; $isFirstCard: boolean }>`
  ${({ $hasPromo, $isFirstCard }) =>
    $hasPromo &&
    css`
      margin-top: ${$isFirstCard ? 6 : 12}px;
    `}
`;

const Wrapper = styled.View<{ $isEarnCard: boolean }>`
  border-radius: ${({ $isEarnCard }) => (!$isEarnCard ? 15 : vars.borderRadius)}px;
  overflow: hidden;
  margin: 0px ${spacing.base * 3}px;
`;

const Outter = styled.View<{ $hasPromo?: boolean; $communityFavorite?: boolean; $isEarnCard: boolean }>`
  border-radius: ${({ $hasPromo, $isEarnCard }) => (!$isEarnCard ? 15 : $hasPromo ? 5 : vars.borderRadius)}px;
  overflow: hidden;
  background: yellow;
  padding: ${({ $isEarnCard }) => ($isEarnCard ? spacing.base * 2 : 0)}px;
  background-color: ${({ $theme }) => ($theme.type === DARK_THEME ? $theme.colors.background7 : colors.white)};
  margin: ${({ $hasPromo }) => ($hasPromo ? 2 : 0)}px;
  ${({ $hasPromo, $communityFavorite, $isEarnCard }) =>
    ($hasPromo || $communityFavorite) &&
    $isEarnCard &&
    css`
      padding-top: ${spacing.base * 3}px;
    `}
  ${({ $communityFavorite }) =>
    $communityFavorite &&
    css`
      border: 2px solid ${colors.magicBlue};
    `};
`;

const InnerWrapper = styled.View`
  position: relative;
  overflow: hidden;
  border-radius: ${vars.borderRadius}px;
  display: flex;
  flex-direction: row;
  padding: 3px 0px;
`;

const InnerWrapperV2 = styled.View`
  position: relative;
  overflow: hidden;
  width: 100%;
  border-radius: ${vars.borderRadius}px;
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: ${spacing.base}px ${spacing.regular}px;
  gap: ${spacing.base}px;
`;

const TextWrapper = styled.View`
  flex: 1;
`;

const Title = styled.Text<{ $marginTop?: number }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.large}px;
  margin-top: ${({ $marginTop }) => $marginTop || 0}px;
  margin-bottom: 8px;
  line-height: 28px;
`;

const TitleImgWrapper = styled.View`
  margin: 12px 0 8px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  margin-bottom: 8px;
  font-size: ${typo.size.regular}px;
  line-height: 19px;
`;

const TitleV2 = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.medium2}px;
`;

const DescriptionV2 = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.small}px;
  max-width: 180px;
`;

const ArcadeCardImage = styled.Image<{ $cardType: EarnConfigCardTypeEnum; $screenWidth: number }>`
  ${({ $cardType, $screenWidth }) => {
    const width = $screenWidth - spacing.base * 6;
    const height = width / ($cardType === EarnConfigCardTypeEnum.Large ? 1.772 : 3.5);
    return `
      width: ${width}px;
      height: ${height}px;
   `;
  }}
`;

const ArcadeCardIcon = styled.Image`
  width: 49px;
  height: 49px;
  border-radius: 200px;
`;

const IconWrapperV2 = styled.View`
  position: absolute;
  right: 30px;
  top: 5px;
`;

const ButtonsContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)`
  top: -9px;
  right: 36px;
  height: 17px;
`;

const BonusWrapper = styled.View<{ $backgroundColor: string }>`
  flex-direction: row;
  align-items: center;
  height: 27px;
  padding: 0px 8px;
  border-radius: 40px;
  background: ${({ $backgroundColor }) => $backgroundColor || colors.magicBlue};
  align-self: flex-start;
  position: absolute;
  z-index: 1;
  top: -12px;
  left: ${spacing.base * 5}px;
`;

const CommunityFavoriteWrapper = styled(BonusWrapper)`
  top: -10px;
`;

const FromPlaytimeWrapper = styled(BonusWrapper)`
  top: -12px;
  background-color: ${colors.lightBlue};
`;

const BitcoinSideways = styled(FastImage)`
  width: 20px;
  height: 21px;
  margin-right: 5px;
  position: relative;
  top: -1px;
`;

export const Star = styled(BitcoinSideways)`
  width: 17px;
  height: 17px;
  margin-right: 5px;
  margin-left: 3px;
  position: relative;
  top: -1px;
`;

export const Controller = styled(Star)`
  width: 20px;
  height: 20px;
`;

const BonusText = styled.Text`
  color: ${colors.black};
  font-size: ${typo.size.tiny}px;
  font-family: ${typo.main.regular};
`;

export const BonusTextFavorite = styled(PrimaryLabel)<{ $isHighestPaying: boolean }>`
  color: ${colors.white};
  ${({ $isHighestPaying }) =>
    $isHighestPaying &&
    css`
      position: relative;
      top: -1px;
    `}
`;

export const FromPlaytimeLabel = styled(PrimaryLabel)<{ $isHighestPaying: boolean }>`
  color: ${colors.blackBlue};
`;

const BonusTextBold = styled(BonusText)`
  font-family: ${typo.main.bold};
`;

const GradientWrapper = styled.View`
  width: 800px;
  height: 800px;
  top: -50%;
  left: -50%;
  position: absolute;
`;

const RightImgWrapper = styled.View<{ $top: number; $screenWidth: number }>`
  position: absolute;
  top: ${({ $top }) => $top}px;
  right: -2px;
  width: ${({ $screenWidth }) => $screenWidth / 2.78}px;
  height: ${({ $screenWidth }) => $screenWidth / 2.78 / 1.219}px;
`;

const BannerLabel = styled(PrimaryLabel)`
  color: ${colors.white};
  font-size: ${typo.size.tiny}px;
`;

type Props = {
  hidePromo?: boolean;
  type: OfferwallType;
  isFirstCard?: boolean;
  ctaWrapperStyles?: CSSProperties;
  index: number;
  noAnimation?: boolean;
  noActions?: boolean;
  tab?: EarnTab;
  onClickGamesCard?: (item: OfferwallActionType) => void;
};

const getLocalProps = (type: string) => {
  switch (type) {
    case OfferwallType.adgate:
      return EARN_OFFERWALL_SECONDARY_PROPS.ADGATE_TYPE;

    case OfferwallType.bitlabs:
      return EARN_OFFERWALL_SECONDARY_PROPS.BITLABS_TYPE;

    case OfferwallType.adjoe:
      return EARN_OFFERWALL_SECONDARY_PROPS.ADJOE_TYPE;

    case OfferwallType.adjoe_apps:
      return EARN_OFFERWALL_SECONDARY_PROPS.ADJOE_NON_GAMING_TYPE;

    case OfferwallType.poll:
      return EARN_OFFERWALL_SECONDARY_PROPS.POLL_TYPE;

    case OfferwallType.tap:
      return EARN_OFFERWALL_SECONDARY_PROPS.TAP_TYPE;

    case OfferwallType.surveys:
      return EARN_OFFERWALL_SECONDARY_PROPS.SURVEYS_TYPE;

    case OfferwallType.video:
      return EARN_OFFERWALL_SECONDARY_PROPS.VIDEOS_TYPE;

    case OfferwallType.bitlabs_magic_receipts:
      return EARN_OFFERWALL_SECONDARY_PROPS.RECEIPTS_TYPE;

    case OfferwallType.fwb:
      return EARN_OFFERWALL_SECONDARY_PROPS.FWB;

    case OfferwallType.revu:
      return EARN_OFFERWALL_SECONDARY_PROPS.REVU_TYPE;

    case OfferwallType.zbd_offers:
      return EARN_OFFERWALL_SECONDARY_PROPS.ZBD_OFFERS_TYPE;

    default:
      return null;
  }
};

export const BonusMultiplier = memo(
  ({
    bonus,
    style = {},
    labelStyle = {},
    endDate,
  }: {
    bonus: number;
    style?: StyleProp<ViewStyle>;
    labelStyle?: StyleProp<TextStyle>;
    endDate: string;
  }) => {
    return (
      <BonusWrapper style={style} $backgroundColor={colors.lime}>
        <BitcoinSideways source={bitcoinSideways} />
        <BonusTextBold style={labelStyle}>{bonus}x </BonusTextBold>
        <BonusText style={labelStyle}>rewards 'til {formatDateUserFriendlyV2(endDate)}!</BonusText>
      </BonusWrapper>
    );
  }
);

const handleEventFeatureDetail = ({
  tab,
  localProps,
  type,
}: {
  tab: EarnTab;
  localProps: any;
  type: OfferwallType;
}) => {
  if (type === OfferwallType.surveys) return 'more_surveys';
  if (tab === EarnTab.GAMES) return localProps?.DESCRIPTION;
  if (tab === EarnTab.QUESTS) return localProps?.card_subtitle;
};

const CtaWrapperMemo = memo(
  ({
    placement,
    localProps,
    type,
    promoData,
    ctaWrapperStyles,
    clickHandlers,
    index,
    tab,
    hasPromo,
    badge,
  }: {
    placement: any;
    localProps: any;
    type: any;
    promoData: any;
    ctaWrapperStyles: any;
    clickHandlers: any;
    index: any;
    tab: EarnTab;
    hasPromo?: boolean;
    badge?: string;
  }) => {
    const dispatch = useAppDispatch();

    // Memoize styles to prevent unnecessary re-renders
    const labelStyles = useMemo(
      () => ({
        color: promoData ? colors.black : colors.white,
      }),
      [promoData]
    );

    const wrapperStyles = useMemo(
      () => ({
        marginTop: 20,
        backgroundColor: promoData ? colors.lime : colors.magicBlue,
        flex: 1,
        marginLeft: index > 0 ? spacing.base : 0,
        paddingHorizontal: localProps?.CTA.length > 1 ? 0 : 30,
        ...ctaWrapperStyles,
      }),
      [promoData, index, localProps?.CTA.length, ctaWrapperStyles]
    );

    /* Handling click event for cards - which has a CTA / button */
    const handleClickEvent = () => {
      trackAppHighValueClickHelper({
        tab,
        badge,
        order: index + 1 /* order in backend start from 1 */,
        earn_type: type,
        is_promo: hasPromo,
        feature: localProps.TITLE,
        feature_detail: handleEventFeatureDetail({
          tab,
          localProps,
          type,
        }),
      });
    };

    return (
      <ButtonsContainer>
        {(localProps?.CTA ?? []).map((cta, buttonIndex) =>
          cta.title === TAP_RESEARCH_CTA_TITLE && !placement ? null : (
            <Button
              testID={cta.testId}
              key={cta.title}
              type={PRIMARY_BUTTON}
              onPress={() => {
                /* Specific code for surveys here, only card with 2 CTAs */
                if (localProps?.CTA && localProps?.CTA.length > 1) {
                  // dispatch for what button was clicked
                  dispatch(
                    showOfferwall({
                      earnCard:
                        cta.title === TAP_RESEARCH_CTA_TITLE
                          ? TrackOfferwallEarnCard.TAP
                          : TrackOfferwallEarnCard.BITLABS,
                    })
                  );
                }
                dispatch(
                  showOfferwall({
                    earnCard: convertBetweenTypeAndAnalyticsProvider(type),
                  })
                );
                cta.onPress?.();
                clickHandlers[buttonIndex]?.();
                handleClickEvent();
              }}
              label={cta.title}
              labelStyles={labelStyles}
              wrapperStyles={wrapperStyles}
              icon={localProps?.CTA_EXTERNAL_URL_IOS && Platform.OS === PLATFORM_IOS ? ICONS.RMX_SHARE : undefined}
              iconRight
              iconColor={promoData ? colors.black : colors.white}
              iconSize={16}
              iconPadding={5}
              iconType={REMIX}
            />
          )
        )}
      </ButtonsContainer>
    );
  }
);

const gradientWrapperStyles = {
  width: 800,
  height: 1500,
};

const MiddleComponent = ({ localProps }) => {
  if (localProps?.MIDDLE_COMPONENT) {
    const Component = localProps?.MIDDLE_COMPONENT;
    return <Component />;
  }
  return null;
};

export const EarnCard = memo(
  ({
    type,
    isFirstCard,
    ctaWrapperStyles,
    index,
    noAnimation,
    noActions,
    hidePromo,
    tab = EarnTab.EARN,
    onClickGamesCard,
  }: Props) => {
    const { screenWidth } = useScreen();
    const theme = useTheme();
    const localProps = useMemo(() => (tab === EarnTab.EARN ? getLocalProps(type) : null), [type, tab]);
    const { placement } = useTapResearch();
    const { data: adsConfig } = useAds();
    const { surveys } = adsConfig || {};
    const [key, setKey] = useState(0);
    const { shouldRenderPromo, promoData } = usePromo({
      type: type === OfferwallType.surveys ? [BITLABS_TYPE, TAP_TYPE, CPX_TYPE, PRIME_TYPE] : type,
      callingBackOnFinish: true,
    });

    const isEarnCard = useMemo(() => tab === EarnTab.EARN, [tab]);

    const gameCardProps: EarnConfigType | null = useMemo(() => {
      if (tab === EarnTab.EARN) {
        return null;
      }
      if (tab === EarnTab.QUESTS) {
        return adsConfig?.quests?.find((card) => card.offerwall === type);
      }
      return adsConfig?.arcade?.find((card) => card.offerwall === type);
    }, [tab, adsConfig, type]);

    if (!type) return <NoEarnCard />;

    if (!localProps && !gameCardProps) return <NoEarnCard />;

    const { bonus, endDate: endDatePromoCard } = promoData ?? {};

    // @ts-expect-error 2339
    const { endDate, onFinish, preffixText, suffixText } = useMemo(
      () => (localProps?.GET_TIME_LEFT_CARD_DATA ? localProps?.GET_TIME_LEFT_CARD_DATA() : {}),
      [localProps?.GET_TIME_LEFT_CARD_DATA, key]
    );

    const timerComponent = useMemo(
      () =>
        hidePromo
          ? null
          : (endDatePromoCard ?? endDate) && (
              <TimeLeftCardWrapper
                endDate={endDatePromoCard ?? endDate}
                small
                onFinish={() => (onFinish ? onFinish() : setKey((key) => key + 1))}
                prefixText={preffixText}
                suffixText={suffixText}
              />
            ),
      // no deps needed here, we only show this component once we have the promo data
      // putting deps here causes issues for some reason
      // only need the key to trigger re-render when timer runs out
      [key, hidePromo, endDatePromoCard, endDate]
    );

    const hasPromo = hidePromo
      ? false
      : useMemo(() => !!promoData && shouldRenderPromo, [promoData, shouldRenderPromo]);

    const mainWrapperStyles = useMemo(
      () => ({
        style: localProps?.style ?? undefined,
      }),
      [localProps?.style]
    );

    const HandleBanner: {
      Component: React.ReactNode | null;
      badge: string | null;
    } = useMemo(() => {
      if (!gameCardProps?.badge && !hasPromo)
        return {
          Component: null,
          badge: null,
        };

      const isHighestPaying = gameCardProps?.badge === EarnConfigBadgeEnum.HighestPaying;
      const isCommunityFavorite = gameCardProps?.badge === EarnConfigBadgeEnum.CommunityFavorite;
      if (hasPromo)
        return {
          Component: <BonusMultiplier bonus={bonus} endDate={endDatePromoCard ?? endDate} />,
          badge: 'bonus',
        };
      if (isHighestPaying || isCommunityFavorite) {
        const label = isHighestPaying ? 'Highest Paying' : 'Community Favorite';
        return {
          Component: (
            <CommunityFavoriteWrapper $backgroundColor={colors.magicBlue}>
              {isCommunityFavorite && <Star source={star} />}
              <BonusTextFavorite $isHighestPaying={isHighestPaying}>
                {isHighestPaying ? '🤑 Highest Paying' : 'Community Favorite'}
              </BonusTextFavorite>
            </CommunityFavoriteWrapper>
          ),
          badge: label,
        };
      }
      if (type === OfferwallType.adjoe_apps) {
        return {
          Component: (
            <FromPlaytimeWrapper $backgroundColor={colors.lightBlue}>
              <Controller source={controller} />
              <FromPlaytimeLabel $isHighestPaying={isHighestPaying}>From Playtime</FromPlaytimeLabel>
            </FromPlaytimeWrapper>
          ),
          badge: 'from_playtime',
        };
      }
      if (type === ZBD_OFFERS_TYPE) {
        return {
          Component: (
            <BonusWrapper>
              <BannerLabel>🤑 Highest Paying</BannerLabel>
            </BonusWrapper>
          ),
          badge: 'highest_paying',
        };
      }
    }, [hasPromo, bonus, endDate, endDatePromoCard, gameCardProps?.badge, type]);

    /* Handling click event for cards - which has a CTA / button */
    const handleClickEvent = () => {
      trackAppHighValueClickHelper({
        tab,
        order: index,
        earn_type: type,
        is_promo: hasPromo,
        badge: HandleBanner.badge,
        feature: gameCardProps.card_title,
        feature_detail: handleEventFeatureDetail({
          tab,
          localProps: gameCardProps,
          type,
        }),
      });
    };

    const handleClickGameCard = useCallback(() => {
      onClickGamesCard?.({ type });
      handleClickEvent();
    }, [onClickGamesCard, type, gameCardProps, tab, index, hasPromo]);

    const LottieViewMemo = useMemo(
      () =>
        isEarnCard &&
        localProps?.IMAGE && (
          <RightImgWrapper $top={localProps?.IMAGE_OFFSET_TOP ?? 0} $screenWidth={screenWidth}>
            <LottieView
              resizeMode={RESIZE_CONTAIN}
              source={localProps?.IMAGE}
              autoPlay={true}
              style={{ width: '100%', height: '100%' }}
            />
          </RightImgWrapper>
        ),
      [isEarnCard, localProps?.IMAGE_OFFSET_TOP, localProps?.IMAGE, screenWidth]
    );

    const ImageMemo = useMemo(
      () =>
        isEarnCard && (
          <RightImgWrapper $top={localProps?.IMAGE_OFFSET_TOP ?? 0} $screenWidth={screenWidth}>
            <FastImage
              resizeMode={RESIZE_CONTAIN}
              source={localProps.IMAGE}
              style={{ width: '100%', height: '100%' }}
            />
          </RightImgWrapper>
        ),
      [isEarnCard, localProps?.IMAGE_OFFSET_TOP, localProps?.IMAGE, screenWidth]
    );

    const AutoResizeLocalImageMemo = useMemo(
      () =>
        !isEarnCard &&
        gameCardProps?.card_graphic_url && (
          <ArcadeCardImage
            $cardType={gameCardProps.card_type}
            $screenWidth={screenWidth}
            source={{ uri: gameCardProps.card_graphic_url }}
          />
        ),
      [isEarnCard, gameCardProps]
    );

    const CtaWrapperMemoized = useCallback(
      ({ clickHandlers }: { clickHandlers: any }) =>
        localProps?.CTA && (
          <CtaWrapperMemo
            placement={placement}
            localProps={localProps}
            type={type}
            promoData={promoData}
            ctaWrapperStyles={ctaWrapperStyles}
            clickHandlers={clickHandlers}
            index={index}
            tab={tab}
            hasPromo={hasPromo}
            badge={HandleBanner.badge}
          />
        ),
      [placement, localProps, type, promoData, ctaWrapperStyles, index, tab]
    );

    const InnerComponent = useCallback(
      ({ clickHandlers, noActions }: { clickHandlers: Array<() => void>; noActions?: boolean }) => {
        return (
          <MainWrapper
            testID={`${BANNER_SECTION_ID}_${type}`}
            $hasPromo={hasPromo || !!gameCardProps?.badge}
            $isFirstCard={isFirstCard}
            entering={!noAnimation && FadeInDown}
            style={mainWrapperStyles.style}
          >
            <AnimatedTouchable
              disabled={isEarnCard}
              noScale={isEarnCard}
              onPress={isEarnCard ? undefined : handleClickGameCard}
              testID={getOfferwallCtaButtonTestId({ offerwall: type, tab })}
              accessibilityLabel={getOfferwallCtaButtonTestId({ offerwall: type, tab })}
            >
              {HandleBanner.Component}
              {timerComponent}
              <Wrapper $isEarnCard={isEarnCard}>
                {hasPromo && (
                  <GradientWrapper>
                    <LinearGradient colors={[colors.lime, colors.darkBlue]} style={gradientWrapperStyles} />
                  </GradientWrapper>
                )}
                <Outter
                  $isEarnCard={isEarnCard}
                  $theme={theme}
                  $hasPromo={hasPromo}
                  $communityFavorite={!!gameCardProps?.badge && !hasPromo}
                >
                  {AutoResizeLocalImageMemo}
                  {isEarnCard ? (
                    <InnerWrapper activeOpacity={1}>
                      <TextWrapper>
                        {localProps?.TITLE && (
                          <Title $marginTop={type === OfferwallType.adjoe_apps ? 12 : 0}>{localProps?.TITLE}</Title>
                        )}
                        {localProps?.TITLE_IMAGE && (
                          <TitleImgWrapper>
                            <AutoResizeLocalImage imageSource={localProps?.TITLE_IMAGE} width={179} />
                          </TitleImgWrapper>
                        )}

                        {localProps?.DESCRIPTION && <Description>{localProps?.DESCRIPTION}</Description>}
                        {localProps?.DESCRIPTION_RICH && <localProps.DESCRIPTION_RICH />}
                      </TextWrapper>
                    </InnerWrapper>
                  ) : (
                    <>
                      <InnerWrapperV2 activeOpacity={1}>
                        <ArcadeCardIcon source={{ uri: gameCardProps?.card_icon_url }} />
                        <View>
                          {gameCardProps.card_title && <TitleV2>{gameCardProps.card_title}</TitleV2>}
                          {gameCardProps.card_subtitle && <DescriptionV2>{gameCardProps.card_subtitle}</DescriptionV2>}
                        </View>
                        <IconWrapperV2>
                          <Icon
                            name={gameCardProps.is_leaving_app ? ICONS.RMX_SHARE : 'arrow-right'}
                            type={gameCardProps.is_leaving_app ? REMIX : null}
                            size={icons.size.regular}
                            color={theme.colors.textPrimary}
                          />
                        </IconWrapperV2>
                      </InnerWrapperV2>
                    </>
                  )}
                  {noActions ? (
                    <View style={{ height: 20 }} />
                  ) : (
                    <>
                      {<MiddleComponent localProps={localProps} />}
                      {<CtaWrapperMemoized clickHandlers={clickHandlers} />}
                    </>
                  )}
                  {localProps?.LOTTIE_IMAGE && LottieViewMemo}
                  {!localProps?.LOTTIE_IMAGE && ImageMemo}
                </Outter>
              </Wrapper>
            </AnimatedTouchable>
          </MainWrapper>
        );
      },
      [
        mainWrapperStyles,
        HandleBanner,
        timerComponent,
        hasPromo,
        isEarnCard,
        theme,
        localProps,
        CtaWrapperMemoized,
        LottieViewMemo,
        AutoResizeLocalImageMemo,
        type,
      ]
    );

    if (type === OfferwallType.surveys && !surveys?.length) return <NoEarnCard />;

    if (type === OfferwallType.loyalty_program) return <ContestCard />;

    if (Array.isArray(localProps?.PARENT_COMPONENT)) {
      // we should never have more than 2 CTA buttons
      const C1 = localProps?.PARENT_COMPONENT[0];
      const C2 = localProps?.PARENT_COMPONENT[1];

      return (
        <C1
          description={localProps?.DESCRIPTION}
          image={localProps?.IMAGE}
          renderProp={(onClick) => (
            <C2 renderProp={(onClick2) => <InnerComponent clickHandlers={[onClick, onClick2]} />} />
          )}
        />
      );
    }

    if (!localProps?.PARENT_COMPONENT)
      return (
        <InnerComponent
          clickHandlers={noActions ? null : localProps?.CTA ? [localProps?.CTA[0]?.onPress] : undefined}
          noActions={noActions}
        />
      );

    return (
      <localProps.PARENT_COMPONENT
        description={localProps?.DESCRIPTION}
        image={localProps?.IMAGE}
        renderProp={(onClick) => <InnerComponent clickHandlers={[onClick]} />}
      />
    );
  }
);
