import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import styled from 'styled-components/native';
import { TextInput } from 'react-native';
import { useSelector } from 'react-redux';
import BigNumber from 'bignumber.js';

// Components
import { AppLovinMrecBanner } from '../../components/earn/applovin/applovin-mrec-banner';
import { BoldLabel, NonClickableWrapper, PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { AnimatedTouchable } from '../../components/animated-touchable';
import { TopPadding } from '../../components/atoms/top-padding';
import { NavBarContainer } from '../../containers/nav-bar';
import { BuyBitcoinCards } from '../buy-bitcoin';
import { Icon } from '../../components/icon';

// Utils
import { goBack, navigate } from '../../router/navigation-service';
import { satToBTC, btcToSat, formatSats, formatBTC, getCurrencySymbol, satsPerFiatUnit } from '../../utils/amounts';

// Selectors
import {
  selectPreferredCurrencyISOCode,
  selectWalletUsdToCurrencyRate,
  selectWalletStateConfig,
} from '../../selectors/wallet';
import { selectSettings } from '../../selectors/settings';
import { selectFiatBTCUSD } from '../../selectors/fiat';
import { selectIdVerification } from '../../selectors/id-verification';

// Constants
import { ICONS } from '../../constants/icons';
import { RESIZE_COVER } from '../../constants/image';
import { GEOLIST_ROUTE, PASS_KYC_ROUTE } from '../../constants/routes';
import { SATS_CONVERTER_SCREEN_WRAPPER } from '../../constants/tests';
import { colors, spacing, typo, vars } from '../../theme';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import { WALLET_STATE_CONFIG_OPTIONS, RESTRICTED_FEATURES } from '../../constants/compliance';
import { VerificationState } from '../../constants/id-verification';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Actions
import { fetchBTCUSD } from '../../actions/fiat-price';

// Assets
import bitcoin3 from '../../assets/images/bitcoin-3.png';
import btcSideways from '../../assets/images/bitcoin-sideways.png';
import starsBg from '../../assets/images/polls.png';

const OutterContainer = styled.ScrollView`
  flex: 1;
  padding: ${spacing.base * 3}px;
`;

const Container = styled.View`
  align-items: center;
  padding: 20px;
  margin-bottom: ${spacing.base * 2}px;
  background-color: ${colors.white};
  border-radius: ${vars.borderRadius * 2}px;
`;

const Title = styled(BoldLabel)`
  font-size: ${typo.size.large3}px;
  margin-bottom: 10px;
  color: ${colors.blackBlue};
`;

const Subtitle = styled(PrimaryLabel)`
  font-size: 16px;
  margin-bottom: 20px;
  color: ${colors.blackBlue};
`;

const InputWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  width: 100%;
  margin-bottom: 15px;
  border-width: 1px;
  border-color: ${colors.blackBlue};
  border-radius: 8px;
  padding: ${spacing.base * 1.5}px;
`;

const StyledTextInput = styled(TextInput)`
  flex: 1;
  font-size: 28px;
  font-family: ${typo.main.whyteRegular};
  color: ${colors.blackBlue};
`;

const UnitText = styled(PrimaryLabel)`
  font-size: 18px;
  margin-left: 10px;
  color: ${colors.blackBlue};
`;

const UnitTextSmall = styled(UnitText)`
  font-size: ${typo.size.tiny}px;
`;

const InputRightContainer = styled(AnimatedTouchable)`
  align-items: center;
  flex-direction: row;
`;

const FlagImageWrapper = styled.View`
  width: 21px;
  height: 21px;
  overflow: hidden;
  border-radius: 200px;
  align-items: center;
  margin-right: -4px;
`;

const FlagImg = styled(Animated.Image)`
  width: 32px;
  height: 21px;
  border-radius: 200px;
`;

const BTCImg = styled(Animated.Image)`
  width: 21px;
  height: 21px;
  border-radius: 200px;
`;

const BuyBTCSectionWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin: ${spacing.base * 2}px 0;
`;

const BuyBtcImg = styled(Animated.Image)`
  width: 25px;
  height: 25px;
  margin-right: 10px;
`;

const SectionTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.medium4}px;
  color: ${colors.white};
`;

const AnimationWrapper = styled(Animated.View)<{ $screenWidth: number; $screenHeight: number }>`
  top: 0;
  left: 0;
  z-index: -1;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  height: ${({ $screenHeight }) => $screenHeight}px;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.9);
`;

const StyledBG = styled(FastImage)`
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
`;

const BuyBitcoinSection = () => {
  const complianceConfig = useSelector(selectWalletStateConfig);
  const { status: verificationStatus } = useSelector(selectIdVerification);
  if (!complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN]) return null;
  const shouldPassKyc =
    complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN] === WALLET_STATE_CONFIG_OPTIONS.KYC &&
    verificationStatus !== VerificationState.Approved;
  return (
    <>
      <BuyBTCSectionWrapper>
        <BuyBtcImg source={btcSideways} />
        <SectionTitle>Buy Bitcoin</SectionTitle>
      </BuyBTCSectionWrapper>
      <AnimatedTouchable onPress={shouldPassKyc ? () => navigate(PASS_KYC_ROUTE) : undefined}>
        <NonClickableWrapper $enabled={shouldPassKyc}>
          <BuyBitcoinCards />
        </NonClickableWrapper>
      </AnimatedTouchable>
    </>
  );
};

export const SatsConverterScreen = memo(() => {
  const { screenWidth, screenHeight } = useScreen();
  const preferredCurrencyISOCode = useSelector(selectPreferredCurrencyISOCode);
  const settings = useSelector(selectSettings);
  const dispatch = useAppDispatch();

  // Fetch BTC price in USD
  const btcPrice = useSelector(selectFiatBTCUSD);
  const usdToCurrencyRate = useSelector(selectWalletUsdToCurrencyRate); // Conversion rate from USD to selected currency
  const initialSats = useMemo(() => satsPerFiatUnit(), [btcPrice, usdToCurrencyRate]);

  const handleBtcRate = useCallback(() => {
    dispatch(fetchBTCUSD());
  }, [dispatch]);

  useEffect(() => {
    handleBtcRate();
  }, [handleBtcRate]);

  const handleFlagImg = useCallback(() => {
    if (!settings) return;
    return settings.currencies?.find((currency) => currency.code === preferredCurrencyISOCode)?.flagUrl;
  }, [settings, preferredCurrencyISOCode]);

  // Compute exchange rate: sats per unit of preferred currency
  const exchangeRate = useMemo(() => {
    if (btcPrice > 0 && usdToCurrencyRate > 0) {
      return 100000000 / (btcPrice * usdToCurrencyRate);
    }
    // Handle cases where btcPrice or usdToCurrencyRate are not available
    return 0;
  }, [btcPrice, usdToCurrencyRate]);

  // Set initial fiat and BTC values
  const initialFiat = exchangeRate > 0 ? (initialSats / exchangeRate).toFixed(2) : '0.00';

  const [satsValue, setSatsValue] = useState(String(initialSats));
  const [fiatValue, setFiatValue] = useState(initialFiat);
  const initialBtcRaw = satToBTC({ amount: initialSats }).toString();
  const [btcValue, setBtcValue] = useState<BigNumber | string>(formatBTC({ amount: initialBtcRaw }));

  // Handlers for input changes
  const handleSatsChange = useCallback(
    (value) => {
      const sanitizedValue = value.replace(/[^0-9]/g, '');
      setSatsValue(sanitizedValue);
      if (sanitizedValue && exchangeRate > 0) {
        const sats = new BigNumber(sanitizedValue);
        const fiat = sats.dividedBy(exchangeRate).toFixed(2);
        setFiatValue(fiat);

        const btc = satToBTC({ amount: sats });
        setBtcValue(formatBTC({ amount: btc }));
      } else {
        setFiatValue('');
        setBtcValue('');
      }
    },
    [exchangeRate]
  );

  const handleFiatChange = useCallback(
    (value) => {
      let sanitizedValue = value.replace(',', '.');

      // Allow only numbers and a single dot
      sanitizedValue = sanitizedValue.replace(/[^0-9.]/g, '');

      // Remove extra dots if there are multiple
      sanitizedValue = sanitizedValue.replace(/(\..*)\./g, '$1');
      setFiatValue(sanitizedValue);
      if (sanitizedValue && exchangeRate > 0) {
        const fiat = parseFloat(sanitizedValue);
        const sats = (fiat * exchangeRate).toFixed(0);
        setSatsValue(sats);

        const btc = satToBTC({ amount: sats });
        setBtcValue(formatBTC({ amount: btc }));
      } else {
        setSatsValue('');
        setBtcValue('');
      }
    },
    [exchangeRate]
  );

  const handleBtcChange = useCallback(
    (value) => {
      let sanitizedValue = value.replace(/[^0-9.]/g, '');

      if ((sanitizedValue.match(/\./g) || []).length > 1) {
        sanitizedValue = sanitizedValue.slice(0, sanitizedValue.lastIndexOf('.'));
      }

      setBtcValue(sanitizedValue);

      if (sanitizedValue) {
        const btcAmount = parseFloat(sanitizedValue);
        if (!Number.isNaN(btcAmount)) {
          const sats = btcToSat(btcAmount);
          setSatsValue(sats);

          if (exchangeRate > 0) {
            const fiat = (parseFloat(sats) / exchangeRate).toFixed(2);
            setFiatValue(fiat);
          } else {
            setFiatValue('');
          }
        }
      } else {
        setSatsValue('');
        setFiatValue('');
      }
    },
    [exchangeRate]
  );

  const flagImgUrl = useMemo(() => handleFlagImg(), [handleFlagImg]);

  return (
    <ScreenWrapperContainer testID={SATS_CONVERTER_SCREEN_WRAPPER}>
      <AnimationWrapper
        $screenWidth={screenWidth}
        $screenHeight={screenHeight}
        entering={FadeIn.duration(600)}
        exiting={FadeOut}
      >
        <StyledBG source={starsBg} repeat={true} resizeMode={RESIZE_COVER} />
      </AnimationWrapper>
      <NavBarContainer
        title="Sats Converter"
        navbarWrapperStyles={{
          borderBottomWidth: 0,
          backgroundColor: 'transparent',
        }}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={colors.white}
        titleColor={colors.white}
        customIOSBackAction={goBack}
        leftIconOnPress={goBack}
      />
      <TopPadding />
      <OutterContainer contentContainerStyle={{ paddingBottom: 70 }}>
        <Container>
          <Title>Sats Converter</Title>
          <Subtitle>Convert sats to any currency & BTC</Subtitle>

          {/* Fiat Currency Input */}
          <InputWrapper>
            <StyledTextInput
              placeholder="0.00"
              placeholderTextColor={colors.darkGray}
              value={`${getCurrencySymbol({ code: preferredCurrencyISOCode })}${fiatValue}`}
              onChangeText={handleFiatChange}
              keyboardType="numeric"
            />
            <InputRightContainer onPress={() => navigate(GEOLIST_ROUTE, { isCurrency: true })}>
              {flagImgUrl && (
                <FlagImageWrapper>
                  <FlagImg
                    entering={FadeIn}
                    source={{
                      uri: flagImgUrl,
                    }}
                  />
                </FlagImageWrapper>
              )}
              <UnitTextSmall>{preferredCurrencyISOCode}</UnitTextSmall>
              <Icon name={ICONS.CHEVRON_DOWN} size={12} />
            </InputRightContainer>
          </InputWrapper>

          {/* BTC Input */}
          <InputWrapper>
            <StyledTextInput
              placeholder="0.00000000"
              placeholderTextColor={colors.gray}
              value={btcValue}
              onChangeText={handleBtcChange}
              keyboardType="numeric"
            />
            <BTCImg source={bitcoin3} />
            <UnitTextSmall>BTC{'  '}</UnitTextSmall>
          </InputWrapper>

          {/* Sats Input */}
          <InputWrapper>
            <StyledTextInput
              placeholder="0"
              placeholderTextColor={colors.gray}
              value={formatSats(satsValue)}
              onChangeText={handleSatsChange}
              keyboardType="numeric"
            />
            <UnitText>Sats{'   '}</UnitText>
          </InputWrapper>
        </Container>
        <BuyBitcoinSection />
        <AppLovinMrecBanner />
      </OutterContainer>
    </ScreenWrapperContainer>
  );
});
