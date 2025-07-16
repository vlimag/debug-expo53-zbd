import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Text, ActivityIndicator, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import Animated, { FadeInDown } from 'react-native-reanimated';
import styled from 'styled-components/native';
import * as Animatable from 'react-native-animatable';
import BigNumber from 'bignumber.js';

// Components
import { Button } from '../components/atoms/button';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { NavBarContainer } from '../containers/nav-bar';
import { Icon } from '../components/icon';
import { Keyboard } from '../components/atoms/keyboard';

// Utils
import { numberWithCommas } from '../utils/number';
import { formatRawFiat } from '../utils/amounts';
import { currencyToMsats, mSatsToRawCurrency } from '../services/currency';
import { toastError } from '../utils/toast';
import { navigate } from '../router/navigation-service';
import { vibrate } from '../utils/vibrate';

// Redux
import { setKeyboardAmount, toggleKeyboardUnit, resetKeyboardData } from '../actions/keyboard';
import { selectCurrencyCode } from '../selectors/currency';
import { setPeerPaymentPageTitlePay, setPeerPaymentPageTitleRequest } from '../actions/peer-payment';
import { selectWalletBalance } from '../selectors/wallet';
import { selectKeyboard } from '../selectors/keyboard';
import { selectTheme } from '../selectors/theme';

// Constants
import { PRIMARY_BUTTON } from '../constants/buttons';
import { CAMERA_ROUTE, PAY_REQUEST_ROUTE } from '../constants/routes';
import { FIAT_UNIT } from '../constants/units';
import { ICONS, REMIX } from '../constants/icons';
import { typo } from '../theme';
import { colors } from '../theme/colors';
import { CHOOSE_AMOUNT_WRAPPER_ID, SEND_PAYMENT_NEXT_BTN } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';
import { debounce } from '../utils/debounce';

const AnimatableText = Animatable.createAnimatableComponent(Text);
const Wrapper = styled(Animated.View)`
  background-color: ${({ $theme }) => $theme.colors.background};
  display: flex;
  padding: 0px 30px;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
`;

const Header = styled.Text`
  font-size: 25px;
  color: ${({ theme }) => theme.colors.defaultText};
  font-family: ${typo.main.whyteSuper};
  letter-spacing: 1px;
  text-transform: uppercase;
  text-align: center;
  margin-top: 20px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.defaultText};
  text-align: center;
`;

const Dials = styled.View<{ $screenHeight: number }>`
  margin-top: ${({ $screenHeight }) => ($screenHeight < 600 ? '10px' : '35px')};
`;

const Unit = styled.Text`
  color: ${({ theme }) => theme.colors.defaultText};
  right: 20px;
  position: absolute;
`;

const Actions = styled.View`
  display: flex;
  flex-direction: row;
  width: 100%;
  gap: 16px;
`;

const PrimaryCurrency = styled.View<{ $screenHeight: number }>`
  border-radius: 4px;
  border-width: 1px;
  border-color: ${colors?.lightGray6};
  border-style: solid;
  justify-content: center;
  align-items: center;
  position: relative;
  margin-top: ${({ $screenHeight }) => ($screenHeight < 600 ? '15px' : '25px')};
`;

const TopInputContainer = styled.View`
  height: 65px;
  width: 100%;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  position: relative;
`;

const SecondaryCurrency = styled.View`
  display: flex;
  position: relative;
  justify-content: center;
  align-items: center;
  height: 47px;
`;

const RequestContainer = styled.View`
  flex: 1;
`;

const SwapButton = styled.TouchableOpacity`
  height: 47px;
  width: 47px;
  border-radius: 23.5px;
  background-color: ${({ disabled, theme }) => (!disabled ? theme.colors.primaryButtonBackground : colors.darkGray)};
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  left: 0px;
`;

const DisplayText = styled(AnimatableText)`
  color: ${({ theme }) => theme.colors.defaultText};
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.large}px;
`;

const PayContainer = styled.View`
  flex: 1;
`;

const KeyboardContainer = styled.View`
  width: 100%;
  margin-top: 20px;
`;

const ScanBtnContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  background-color: ${({ theme }) => theme.colors.primaryButtonBackground};
  border-radius: 20px;
`;

const ScanLabel = styled.Text`
  color: ${colors.white};
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.middle}px;
  margin-left: 6px;
`;

type Props = {
  navigation?: Record<string, any>;
  route: Record<string, any>;
};

const ScanBtn = () => (
  <ScanBtnContainer onPress={() => navigate(CAMERA_ROUTE)}>
    <Icon name={ICONS.RMX_QR_SCAN} type={REMIX} color={colors.white} size={16} />
    <ScanLabel>Scan</ScanLabel>
  </ScanBtnContainer>
);

export const ChooseAmountScreen = ({ navigation, route }: Props) => {
  const { screenHeight } = useScreen();
  const { onlyShowPay, onlyShowReceive } = route?.params ?? {};
  const amountValueRef = useRef(null);
  const dispatch = useAppDispatch();
  const [fiatDenominated, setFiatDenominated] = useState(false);
  const [sats, setSats] = useState('0');
  const [fiat, setFiat] = useState(0);
  const [loading, setLoading] = useState(false);
  const keyboard = useSelector(selectKeyboard);
  const theme = useSelector(selectTheme);
  const currencyCode = useSelector(selectCurrencyCode);
  const walletBalance = useSelector(selectWalletBalance);
  const [selectedValue, setSelectedValue] = useState(0);

  const handleGoToPayments = (): void => {
    const userHasEnoughFunds = new BigNumber(walletBalance).isGreaterThanOrEqualTo(parseInt(sats) * 1000);

    if (!userHasEnoughFunds) {
      setLoading(false);
      handleShake();
      toastError('Not enough funds in Wallet.');
      return;
    }

    dispatch(setPeerPaymentPageTitlePay());
    navigate(PAY_REQUEST_ROUTE, {
      amount: parseInt(sats) * 1000,
      localCurrencyCode: currencyCode,
    });
  };

  const handleGoToRequest = (): void => {
    dispatch(setPeerPaymentPageTitleRequest());
    navigate(PAY_REQUEST_ROUTE, {
      amount: parseInt(sats) * 1000,
      localCurrencyCode: currencyCode,
    });
  };

  const debouncedSatsToRaw = useCallback(
    debounce(async (amount, setFiatCallback) => {
      const newFiat = await mSatsToRawCurrency(amount);
      setFiatCallback(newFiat);
    }, 300),
    []
  );

  const updateSats = useCallback(() => {
    const amount = keyboard.amount * 1000;
    setSats(keyboard.amount);
    setSelectedValue(amount);
    debouncedSatsToRaw(amount, setFiat);
  }, [keyboard.amount, debouncedSatsToRaw]);

  const debouncedCurrencyToMSats = useCallback(
    debounce(async (amount, setSats) => {
      const satsAux = (await currencyToMsats(amount)) / 1000;
      setSats(String(satsAux));
      setSelectedValue(satsAux * 1000);
    }, 300),
    []
  );

  const updateFiat = async () => {
    setFiat(keyboard.amount);
    debouncedCurrencyToMSats(keyboard.amount, setSats);
  };

  useEffect(() => {
    if (fiatDenominated) {
      updateFiat();
      return;
    }

    updateSats();
  }, [keyboard.amount, fiatDenominated]);

  // Turn loader off on first load
  const initKeyboard = async (value?: string) => {
    await dispatch(resetKeyboardData());
    await Promise.all(
      String(value || Math.round(selectedValue / 1000))
        .split('')
        .map((digit) => dispatch(setKeyboardAmount(digit)))
    );
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (keyboard.unit === FIAT_UNIT) dispatch(toggleKeyboardUnit());
    setTimeout(() => initKeyboard(), 300);
  }, []);

  const handleSwap = () => {
    setLoading(true);
    const toAddToKeyboard = fiatDenominated ? `${sats}` : `${parseFloat(String(fiat)).toFixed(2)}`;
    dispatch(toggleKeyboardUnit());
    setFiatDenominated(!fiatDenominated);
    setTimeout(() => {
      setSats('0');
      setFiat(0);
      initKeyboard(toAddToKeyboard !== '0.00' ? toAddToKeyboard : '0');
    }, 1000);
  };

  const handleShake = () => {
    if (sats === '0') return;
    amountValueRef.current?.shake(200);
    vibrate(150);
  };

  const handleInputValue = () => {
    if (loading) return '';
    return !fiatDenominated ? numberWithCommas(sats?.toString() ?? '') : numberWithCommas(fiat?.toString());
  };

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        RightComp={() => onlyShowPay && <ScanBtn />}
        title={onlyShowPay ? 'Send' : onlyShowReceive ? 'Receive' : 'Pay or Request'}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={() => navigation.goBack()}
        leftIconColor={theme.colors.textPrimary}
      />

      <TopPadding />
      <Wrapper $theme={theme} entering={FadeInDown} testID={CHOOSE_AMOUNT_WRAPPER_ID}>
        <ScrollView
          contentContainerStyle={{
            flex: 1,
            justifyContent: 'center',
          }}
          showsVerticalScrollIndicator={true}
          persistentScrollbar={true}
        >
          <Header theme={theme}>CHOOSE AMOUNT</Header>
          <Description theme={theme}>Type to choose amount</Description>
          <Dials $screenHeight={screenHeight}>
            <SecondaryCurrency>
              <SwapButton disabled={loading} onPress={handleSwap}>
                <Icon name={ICONS.Z_SWITCH} size={25} />
              </SwapButton>

              {!loading ? (
                <DisplayText theme={theme}>
                  {!fiatDenominated ? formatRawFiat(fiat) : numberWithCommas(sats?.toString() ?? '')}
                </DisplayText>
              ) : (
                <ActivityIndicator size={16} color={colors?.magicBlue} />
              )}
              <Unit>{!fiatDenominated ? currencyCode : 'sats'}</Unit>
            </SecondaryCurrency>

            <PrimaryCurrency $screenHeight={screenHeight}>
              <TopInputContainer>
                {!loading ? (
                  <DisplayText ref={amountValueRef}>{handleInputValue()}</DisplayText>
                ) : (
                  <ActivityIndicator size={16} color={colors?.magicBlue} />
                )}
                <Unit>{!fiatDenominated ? 'sats' : currencyCode}</Unit>
              </TopInputContainer>
            </PrimaryCurrency>
          </Dials>
        </ScrollView>
        <Actions>
          {!onlyShowReceive && (
            <PayContainer>
              <Button
                testID={SEND_PAYMENT_NEXT_BTN}
                accessibilityLabel={SEND_PAYMENT_NEXT_BTN}
                type={PRIMARY_BUTTON}
                label="Next"
                onPress={handleGoToPayments}
              />
            </PayContainer>
          )}
          {!onlyShowPay && (
            <RequestContainer>
              <Button type={PRIMARY_BUTTON} label="Next" onPress={handleGoToRequest} />
            </RequestContainer>
          )}
        </Actions>
        <KeyboardContainer>
          <Keyboard
            shouldShake
            unit={keyboard.unit}
            handleShake={handleShake}
            setKeyboardAmount={(n) => dispatch(setKeyboardAmount(n))}
          />
        </KeyboardContainer>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
