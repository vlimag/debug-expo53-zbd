import React, { memo, useCallback, useMemo, useRef } from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator, Platform, View } from 'react-native';

// Hooks
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  StretchInX,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

// Hooks
import { useAdgate } from '../../../hooks/useAdgate';
import { useAppDispatch } from '../../../hooks/redux';
import { usePromo } from '../../../hooks/earn-screen/usePromo';
import { useLaunchDataAuth } from '../../../hooks/query/useLaunchDataAuth';
import { useAdgateOffers } from '../../../hooks/query/useAdgateOffers';
import { useScreen } from '../../../hooks/useScreen';

// Constants
import { ADGATE_TYPE } from '../../../constants/earn';
import { colors, spacing, typo } from '../../../theme';
import { ICONS, REMIX } from '../../../constants/icons';
import { isAndroid, isIOS } from '../../../constants/is-platform';
import { PLATFORM_IOS } from '../../../constants/platform';
import { PRIMARY_BUTTON } from '../../../constants/buttons';

// Types
import { ADGATE_OFFERS_ROUTE } from '../../../constants/routes';

// Actions
import { showOfferwall } from '../../../actions/mixpanel-specifics';

// Utils
import { navigate } from '../../../router/navigation-service';

// Components
import { AdgateInstantLabel } from './adgate-instant-label';
import { SmallItem } from './arcade-preview';
import { Stagger } from '../../stagger';
import { Button } from '../../atoms/button';

// Types
import { TrackOfferwallEarnCard } from '../../../types/analytics';

const GamesWrapper = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  margin-top: ${spacing.base * 2}px;
  justify-content: center;
  gap: ${spacing.base * 2}px;
`;

const ButtonContainer = styled.View`
  flex-direction: row;
`;

const InstantConfirmations = styled.View`
  margin-top: 21px;
`;

const InstantText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
  font-size: ${typo.size.tiny}px;
  line-height: 15.72px;
`;

const InstantTextBold = styled(InstantText)`
  font-family: ${typo.main.whyteBold};
`;

const InstantTextUnderline = styled.TouchableOpacity`
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.textPrimary};
  align-self: center;
`;

export const AdgateMiddleCard = memo(() => {
  const { screenWidth } = useScreen();
  const { adgateData, isFetching: isLoadingInstantUser } = useLaunchDataAuth();
  const { data: offersData, isLoading } = useAdgateOffers();
  const heightRef = useSharedValue(20);
  const ref = useRef(null);

  const isActive = useMemo(() => adgateData?.data?.instantPayment?.isActive, [adgateData]);

  const { promoData } = usePromo({
    type: ADGATE_TYPE,
    callingBackOnFinish: true,
  });

  const dispatch = useAppDispatch();
  const { launchAdgate } = useAdgate();
  const handleAdgate = useCallback(() => {
    if (PLATFORM_IOS === Platform.OS) {
      launchAdgate();
    } else {
      navigate(ADGATE_OFFERS_ROUTE);
    }

    !!showOfferwall &&
      dispatch(
        showOfferwall({
          offerWall: TrackOfferwallEarnCard.ADGATE,
        })
      );
  }, [launchAdgate]);

  const animatedStyles = useAnimatedStyle(() => ({
    height: heightRef.value,
  }));

  const items = useMemo(() => {
    const offersToShow = [];
    for (
      let i = 0;
      i < (offersData && 'offers' in offersData && Array.isArray(offersData.offers) ? offersData.offers.length : 0);
      i++
    ) {
      const offer = offersData.offers[i];
      // Do not show videos/gifs in earn card
      if (!offersData.offers[i].icon_url.match(/\.(gif|mp4)/g)) {
        offersToShow.push(offer);
      }
      if (offersToShow.length === 2) break;
    }
    return offersToShow.map((offer) => (
      <SmallItem
        key={offer.id}
        item={offer}
        width={screenWidth / 2 - spacing.base * 8}
        bannerRight={5}
        instantPayment
        onPressAndContinue={() => {
          dispatch(
            showOfferwall({
              earnCard: TrackOfferwallEarnCard.ADGATE,
            })
          );
        }}
      />
    ));
  }, [offersData]);

  return (
    <Animated.View style={animatedStyles}>
      {(isLoading || isLoadingInstantUser) && (
        <Animated.View entering={FadeIn} exiting={FadeOut}>
          <ActivityIndicator />
        </Animated.View>
      )}
      <>
        {/* here for measurement purposes */}
        <View
          style={{ position: 'absolute', opacity: 0 }}
          onLayout={(event) => {
            ref.current = event;
            heightRef.value = withTiming(event.nativeEvent.layout.height + (isActive ? (isAndroid ? 115 : 135) : 74), {
              duration: 500,
              easing: Easing.out(Easing.quad),
            });
          }}
        >
          {isAndroid && <GamesWrapper>{items}</GamesWrapper>}
        </View>
        <Animated.View entering={FadeIn.delay(200)}>
          {isAndroid && (
            <GamesWrapper>
              <Stagger
                stagger={100}
                duration={500}
                entering={() => StretchInX.delay(500)}
                style={{
                  flexDirection: 'row',
                  flexWrap: 'nowrap',
                  justifyContent: 'center',
                  gap: spacing.base * 2,
                }}
              >
                {items}
              </Stagger>
            </GamesWrapper>
          )}
          <ButtonContainer>
            <Button
              type={PRIMARY_BUTTON}
              onPress={handleAdgate}
              wrapperStyles={{
                backgroundColor: promoData ? colors.lime : colors.magicBlue,
                flex: 1,
                marginTop:
                  offersData &&
                  'offers' in offersData &&
                  Array.isArray(offersData.offers) &&
                  offersData.offers.length > 0 &&
                  isAndroid
                    ? 0
                    : spacing.base * 3,
              }}
              icon={Platform.OS === PLATFORM_IOS ? ICONS.RMX_SHARE : undefined}
              iconRight
              iconColor={promoData ? colors.black : colors.white}
              iconSize={16}
              iconPadding={5}
              iconType={REMIX}
              label={isIOS ? 'See Challenges' : 'Play now'}
              labelStyles={{ color: promoData ? colors.black : colors.white }}
            />
          </ButtonContainer>
          {isActive && (
            <InstantConfirmations>
              <InstantText>
                Now with <InstantTextBold>Instant Confirmations!</InstantTextBold>
              </InstantText>
              <AdgateInstantLabel>
                <InstantTextUnderline>
                  <InstantText>Learn more</InstantText>
                </InstantTextUnderline>
              </AdgateInstantLabel>
            </InstantConfirmations>
          )}
        </Animated.View>
      </>
    </Animated.View>
  );
});
