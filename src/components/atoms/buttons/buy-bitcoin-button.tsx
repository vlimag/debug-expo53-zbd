import { useSpring, animated, config } from '@react-spring/native';
import React, { memo, useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { AnimatedTouchable } from '../../animated-touchable';
import { AnimatedLogo } from '../animated-logo';

// Selectors
import { selectWalletStateConfig } from '../../../selectors/wallet';
import { selectIdVerification } from '../../../selectors/id-verification';

// Constants
import { spacing, typo } from '../../../theme';
import { DARK_THEME } from '../../../constants/themes';
import { BUY_BITCOIN_BANXA, BUY_BITCOIN_ROUTE, PASS_KYC_ROUTE } from '../../../constants/routes';
import { UNLEASH_COINBASE_REFERRAL } from '../../../constants/unleash';
import { WALLET_STATE_CONFIG_OPTIONS, RESTRICTED_FEATURES } from '../../../constants/compliance';
import { VerificationState } from '../../../constants/id-verification';
import { WALLET } from '../../../constants/app';

// Utils
import { navigate, navigateCloseSheet } from '../../../router/navigation-service';

// Services
import { isToggleEnabled } from '../../../services/unleash';

// Hooks
import { useAds } from '../../../hooks/query/useAds';
import { useLaunchDataAuth } from '../../../hooks/query/useLaunchDataAuth';
import { useSpendLock } from '../../../hooks/use-spend-lock';

// Analytics
import { HighValueClickType, trackAppHighValueClickHelper } from '../../../analytics/mixpanel/events';

// Types
import { CustomOfferPlacements } from '../../../types/launch-data';

// Assets
import buyBtcLight from '../../../assets/images/buy-btc-light.png';
import buyBtcDark from '../../../assets/images/buy-btc-dark.png';

const BuyBitcoinContainer = styled(animated.View)`
  height: 45px;
  width: 200px;
  flex-direction: row;
  align-items: center;
  gap: 34px;
  background-color: ${({ theme }) => theme?.colors.brandThemeColor};
  border-radius: 60px;
  padding-left: ${spacing.base}px;
  margin: 0 auto 13px auto;
  opacity: 0;
  overflow: hidden;
`;

const BuyBitcoinText = styled.Text`
  font-size: ${typo.size.medium}px;
  color: ${({ theme }) => (theme.type === DARK_THEME ? 'black' : 'white')};
  font-family: ${typo.main.regular};
`;

const buyBtcAssetStyle = {
  width: 26.54,
  height: 26.54,
};

const _BuyBitcoinAnimatedButton = memo(() => {
  const [animateLogo, setAnimateLogo] = useState(false);
  const { data: adsConfig } = useAds();
  const navigateBuyBitcoinBanxa = useCallback(() => navigateCloseSheet(BUY_BITCOIN_BANXA), []);
  const [coinbaseEnabled, setCoinbaseEnabled] = useState(false);
  const { customOffers } = useLaunchDataAuth();
  const { spendLockShouldKyc } = useSpendLock();
  const complianceConfig = useSelector(selectWalletStateConfig);
  const { status: verificationStatus } = useSelector(selectIdVerification);

  const shouldPassKyc =
    (complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN] === WALLET_STATE_CONFIG_OPTIONS.KYC &&
      verificationStatus !== VerificationState.Approved) ||
    spendLockShouldKyc;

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
      width: 200,
    },
    config: config.slow,
    delay: 300,
    onStart: () => setAnimateLogo(false),
    onRest: () => setAnimateLogo(true),
  });

  const navigateKycRoute = useCallback(() => navigate(PASS_KYC_ROUTE), []);

  const handleBuyBitcoin = useCallback(() => {
    trackAppHighValueClickHelper({
      tab: WALLET,
      feature: HighValueClickType.BuyBitcoin,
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

  return (
    <AnimatedTouchable onPress={shouldPassKyc ? navigateKycRoute : handleBuyBitcoin}>
      <BuyBitcoinContainer style={buyBitcoinSpringProps}>
        <AnimatedLogo
          startAnimation={animateLogo}
          assetLight={buyBtcLight}
          assetDark={buyBtcDark}
          assetStyle={buyBtcAssetStyle}
        />
        <BuyBitcoinText>Buy Bitcoin</BuyBitcoinText>
      </BuyBitcoinContainer>
    </AnimatedTouchable>
  );
});

_BuyBitcoinAnimatedButton.displayName = 'BuyBitcoinAnimatedButton';

export const BuyBitcoinAnimatedButton = _BuyBitcoinAnimatedButton;
