import { useSpring, animated, config } from '@react-spring/native';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { AnimatedTouchable } from './animated-touchable';

// Selectors
import { selectWalletStateConfig } from '../selectors/wallet';

// Assets
import buyBtcLight from '../assets/images/buy-btc-light.png';
import buyBtcDark from '../assets/images/buy-btc-dark.png';
import passKycIcon from '../assets/images/icons/icon_alert_red.png';

// Constants
import { spacing, typo } from '../theme';
import { DARK_THEME } from '../constants/themes';
import { EventProviders } from '../constants/analytics';
import { BUY_BITCOIN_BANXA, BUY_BITCOIN_ROUTE, PASS_KYC_ROUTE } from '../constants/routes';
import { UNLEASH_COINBASE_REFERRAL } from '../constants/unleash';
import { WALLET_STATE_CONFIG_OPTIONS, RESTRICTED_FEATURES } from '../constants/compliance';
import { VerificationState } from '../constants/id-verification';

// Utils
import { navigate, navigateCloseSheet } from '../router/navigation-service';

// Services
import { isToggleEnabled } from '../services/unleash';

// Hooks
import { useAds } from '../hooks/query/useAds';
import { useLaunchDataAuth } from '../hooks/query/useLaunchDataAuth';

// Analytics
import { HighValueClickType, trackAppHighValueClick } from '../analytics/mixpanel/events';

// Types
import { CustomOfferPlacements } from '../types/launch-data';
import { selectIdVerification } from '../selectors/id-verification';

const BuyBitcoinContainer = styled(animated.View)`
  height: 45px;
  width: 200px;
  flex-direction: row;
  align-items: center;
  gap: 34px;
  background-color: ${({ theme }) => theme?.colors.walletBalance};
  border-radius: 60px;
  padding-left: ${spacing.base}px;
  margin: 0 auto 13px auto;
  opacity: 0;
  overflow: hidden;
`;

const VerifyAccountContainer = styled(BuyBitcoinContainer)`
  width: 240px;
  margin: 0 auto;
`;

const BuyBitcoinText = styled.Text`
  font-size: ${typo.size.medium}px;
  color: ${({ theme }) => (theme.type === DARK_THEME ? 'black' : 'white')};
  font-family: ${typo.main.regular};
`;

type AnimatedLogoProps = {
  startAnimation: boolean;
};

const imageStyle = {
  width: 26.54,
  height: 26.54,
};

const AnimatedLogo = memo(({ startAnimation }: AnimatedLogoProps) => {
  const theme = useTheme();
  const [animationStep, setAnimationStep] = useState(0);

  const logoSource = useMemo(() => (theme.type === DARK_THEME ? buyBtcDark : buyBtcLight), [theme.type]);

  useEffect(() => {
    if (startAnimation) setAnimationStep(1);
  }, [startAnimation]);

  const logoAnimationOne = useMemo(
    () => ({
      from: {
        rotate: 0,
        scale: 1,
      },
      to: {
        rotate: -270,
        scale: 0.8,
      },
      onChange: async (val: { value: { rotate: number } }) => {
        if (val.value.rotate < -260) {
          setAnimationStep(2);
        }
      },
      config: { duration: 2000 },
      reset: true,
    }),
    []
  );

  const logoAnimationTwo = useMemo(
    () => ({
      from: {
        rotate: -180,
        scale: 0.8,
      },
      to: {
        rotate: 3600,
        scale: 1,
      },
      config: config.wobbly,
      onRest: () => {
        setTimeout(() => setAnimationStep(1), 3000);
      },
    }),
    []
  );

  const buyBitcoinLogoStyle = useSpring(
    animationStep === 0 ? { rotate: 0, scale: 1 } : animationStep === 1 ? logoAnimationOne : logoAnimationTwo
  );

  const viewStyleMemo = useMemo(
    () => ({
      transform: [
        {
          rotate: buyBitcoinLogoStyle.rotate.to((val) => `${val}deg`),
        },
        { scale: buyBitcoinLogoStyle.scale },
      ],
    }),
    [buyBitcoinLogoStyle]
  );

  return (
    <animated.View style={viewStyleMemo}>
      <FastImage style={imageStyle} source={logoSource} />
    </animated.View>
  );
});

AnimatedLogo.displayName = 'AnimatedLogo';

const _BuyBitcoinAnimatedButton = memo(() => {
  const [animateLogo, setAnimateLogo] = useState(false);
  const { data: adsConfig } = useAds();
  const navigateBuyBitcoinBanxa = useCallback(() => navigateCloseSheet(BUY_BITCOIN_BANXA), []);
  const [coinbaseEnabled, setCoinbaseEnabled] = useState(false);
  const { customOffers } = useLaunchDataAuth();
  const complianceConfig = useSelector(selectWalletStateConfig);
  const { status: verificationStatus } = useSelector(selectIdVerification);
  const shouldPassKyc =
    complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN] === WALLET_STATE_CONFIG_OPTIONS.KYC &&
    verificationStatus !== VerificationState.Approved;

  const checkCoinbase = useCallback(async () => {
    setCoinbaseEnabled(await isToggleEnabled(UNLEASH_COINBASE_REFERRAL));
  }, []);

  useEffect(() => {
    checkCoinbase();
  }, []);

  const buyBitcoinSpringProps = useSpring({
    from: { opacity: 0, width: 100 },
    to: {
      opacity: 1,
      width: shouldPassKyc ? 240 : 200,
    },
    config: config.slow,
    delay: 300,
    onStart: () => setAnimateLogo(false),
    onRest: () => setAnimateLogo(true),
  });

  const handleBuyBitcoin = useCallback(() => {
    trackAppHighValueClick({
      click_type: HighValueClickType.BuyBitcoin,
      analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase],
    });
    const buyBitcoinPlacements = customOffers?.data?.filter?.(
      (offer) => offer.placement === CustomOfferPlacements.BuyBitcoin
    );

    if (buyBitcoinPlacements?.length) {
      navigate(BUY_BITCOIN_ROUTE);
    } else {
      navigateBuyBitcoinBanxa();
    }
  }, [
    adsConfig?.coinbase,
    adsConfig?.coinbase_offer_url,
    navigateBuyBitcoinBanxa,
    coinbaseEnabled,
    customOffers,
    complianceConfig,
  ]);

  if (complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN] === false) return null;
  if (!adsConfig && complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN] === undefined) return null;

  if (shouldPassKyc) {
    return (
      <AnimatedTouchable onPress={() => navigate(PASS_KYC_ROUTE)}>
        <VerifyAccountContainer style={buyBitcoinSpringProps}>
          <FastImage style={imageStyle} source={passKycIcon} />
          <BuyBitcoinText>Verify your account</BuyBitcoinText>
        </VerifyAccountContainer>
      </AnimatedTouchable>
    );
  }

  return (
    <AnimatedTouchable onPress={handleBuyBitcoin}>
      <BuyBitcoinContainer style={buyBitcoinSpringProps}>
        <AnimatedLogo startAnimation={animateLogo} />
        <BuyBitcoinText>Buy Bitcoin</BuyBitcoinText>
      </BuyBitcoinContainer>
    </AnimatedTouchable>
  );
});

_BuyBitcoinAnimatedButton.displayName = 'BuyBitcoinAnimatedButton';

export const BuyBitcoinAnimatedButton = _BuyBitcoinAnimatedButton;
