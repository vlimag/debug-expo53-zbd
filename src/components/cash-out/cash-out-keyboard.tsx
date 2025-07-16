import React, { useRef, useState, useEffect } from 'react';
import { Text, ActivityIndicator, Platform, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Animatable from 'react-native-animatable';

// Utils and Services
import { spacing, typo } from '../../theme';
import { colors } from '../../theme/colors';

// Components
import { Button } from '../atoms/button';
import { Icon } from '../icon';
import { RemainingWrapper } from './remaning-balance';
import { Keyboard } from '../atoms/keyboard';

// Utils
import { numberWithCommas } from '../../utils/number';
import { formatMsatToSat, formatRawFiat } from '../../utils/amounts';
import { vibrate } from '../../utils/vibrate';

// Services
import { navigate } from '../../router/navigation-service';
import { currencyToMsats, mSatsToRawCurrency } from '../../services/currency';

// Redux
import { setKeyboardAmount, toggleKeyboardUnit, resetKeyboardData } from '../../actions/keyboard';
import { selectCurrencyCode } from '../../selectors/currency';
import { selectWallet } from '../../selectors/wallet';

// Constants
import { ICONS } from '../../constants/icons';
import { PLATFORM_ANDROID } from '../../constants/platform';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { PREVIEW_CASHOUT_ROUTE } from '../../constants/routes';
import { FIAT_UNIT } from '../../constants/units';
import { selectTheme } from '../../selectors/theme';
import { selectKeyboard } from '../../selectors/keyboard';
import { CASHOUT_KEYBOARD_ACTIVITY_INDICATOR_TEST_ID, CASHOUT_SWAP_BUTTON_TEST_ID } from '../../constants/tests';

// Hooks
import { useScreen } from '../../hooks/useScreen';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const AnimatableText = Animatable.createAnimatableComponent(Text);
const Wrapper = styled(Animated.View)`
  margin-top: ${PLATFORM_ANDROID === Platform.OS ? '-15px' : 0};
  padding: 0px ${spacing.base * 3}px;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
`;

const OpenKeyboardLabel = styled.Text`
  text-align: center;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Dials = styled.View<{ $screenHeight: number }>`
  margin-top: ${({ $screenHeight }) => ($screenHeight < 600 ? '20px' : '60px')};
`;

const Unit = styled.Text`
  color: ${({ theme }) => theme.colors.defaultText};
  right: 20px;
  position: absolute;
`;

const PrimaryCurrency = styled.View<{ $screenHeight: number }>`
  border-radius: 4px;
  border-width: 1px;
  border-color: ${colors?.lightGray6};
  border-style: solid;
  justify-content: center;
  align-items: center;
  position: relative;
  margin-bottom: ${spacing.base * 4}px;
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
  height: 36px;
  position: relative;
  justify-content: center;
  align-items: center;
`;

const SwapButton = styled.TouchableOpacity`
  height: 47px;
  width: 47px;
  border-radius: 23.5px;
  background-color: ${({ disabled }) => (!disabled ? colors.magicBlue : colors.darkGray)};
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

const RemainingContainer = styled.View`
  align-items: center;
  background-color: ${({ theme }) => theme.colors.inputBottomBG};
  padding: ${spacing.base * 2}px 0;
  width: 100%;
`;

const KeyboardContainer = styled.View`
  width: 100%;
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
  margin-bottom: ${-spacing.base * 3}px;
  text-align: center;
`;

const ErrorLabel = styled.Text`
  margin-top: -${spacing.base * 2}px;
  color: ${colors.red};
  text-align: center;
`;

type Props = {
  cta?: Record<string, any>;
  partner: Record<string, any>;
  balance: number;
  invoice?: string;
  isTopUp?: Boolean;
  selectedValue: number;
  onlyKeyboard?: Boolean;
  closeKeyboard: (...args: Array<any>) => any;
  setSelectedValue: (...args: Array<any>) => any;
};

export const CashOutKeyboard = ({
  cta,
  balance,
  isTopUp,
  invoice,
  partner,
  closeKeyboard,
  selectedValue,
  setSelectedValue,
  onlyKeyboard,
}: Props) => {
  const { screenHeight } = useScreen();
  const amountValueRef = useRef(null);
  const dispatch = useAppDispatch();
  const [fiatDenominated, setFiatDenominated] = useState(false);
  const [sats, setSats] = useState<string | number>('0');
  const [fiat, setFiat] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const keyboard = useSelector(selectKeyboard);
  const theme = useSelector(selectTheme);
  const currencyCode = useSelector(selectCurrencyCode);
  const wallet = useSelector(selectWallet);

  const updateSats = async () => {
    setSats(keyboard.amount);
    setSelectedValue(keyboard.amount * 1000);
    const newFiat = await mSatsToRawCurrency(keyboard.amount * 1000);
    setFiat(newFiat);
  };

  const updateFiat = async () => {
    setFiat(keyboard.amount);
    const satsAux = (await currencyToMsats(keyboard.amount)) / 1000;
    setSats(satsAux);
    setSelectedValue(satsAux * 1000);
  };

  useEffect(() => {
    if (fiatDenominated) {
      updateFiat();
      return;
    }

    updateSats();
  }, [keyboard.amount, fiatDenominated]);

  // Turn loader off on first load
  const initKeyboard = async (value?: number | string) => {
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
    setTimeout(() => {
      initKeyboard();
    }, 300);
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
    return !fiatDenominated ? numberWithCommas(sats?.toString() ?? '') : numberWithCommas(fiat.toString());
  };

  const previewCashOut = () =>
    navigate(PREVIEW_CASHOUT_ROUTE, {
      partner,
      selectedValue: parseInt(String(selectedValue / 1000)) * 1000,
      invoice,
    });

  const handleLimits = () => {
    const errorMessage = `Your maximum transaction size is ${formatMsatToSat(
      wallet?.limits?.chargeLimits?.maxTxAmount
    )} sats`;
    if (isTopUp) setError(errorMessage);
    handleShake();
  };

  const handleAddDigit = async (n) => {
    setError('');

    if (fiatDenominated) {
      const newSats = Math.round((await currencyToMsats(`${keyboard.amount}${n}`)) / 1000);
      const condFiat = isTopUp ? newSats > parseInt(wallet?.limits?.chargeLimits?.maxTxAmount) : newSats > balance;

      if (condFiat) {
        handleLimits();
        return;
      }
    }

    if (!fiatDenominated) {
      const condSats = isTopUp
        ? parseInt(`${keyboard.amount}${n}`) * 1000 > parseInt(wallet?.limits?.chargeLimits?.maxTxAmount)
        : parseInt(`${keyboard.amount}${n}`) > Math.round(balance / 1000);

      if (condSats) {
        handleLimits();
        return;
      }
    }

    dispatch(setKeyboardAmount(n));
  };

  return (
    <Wrapper entering={FadeInDown}>
      <ScrollView showsVerticalScrollIndicator={false} persistentScrollbar={true}>
        {isTopUp && (
          <>
            <Header>CHOOSE AMOUNT</Header>
            <Description>Type to choose amount</Description>
          </>
        )}
        <Dials $screenHeight={screenHeight}>
          <SecondaryCurrency>
            <SwapButton testID={CASHOUT_SWAP_BUTTON_TEST_ID} disabled={loading} onPress={handleSwap}>
              <Icon name={ICONS.Z_SWITCH} size={25} />
            </SwapButton>
            {!loading ? (
              <DisplayText theme={theme}>
                {!fiatDenominated ? formatRawFiat(fiat) : numberWithCommas(sats?.toString() ?? '')}
              </DisplayText>
            ) : (
              <ActivityIndicator
                testID={CASHOUT_KEYBOARD_ACTIVITY_INDICATOR_TEST_ID}
                size={16}
                color={colors?.magicBlue}
              />
            )}
            <Unit>{!fiatDenominated ? currencyCode : 'sats'}</Unit>
          </SecondaryCurrency>
          <PrimaryCurrency $screenHeight={screenHeight}>
            <TopInputContainer>
              <DisplayText ref={amountValueRef}>{handleInputValue()}</DisplayText>
              <Unit>{!fiatDenominated ? 'sats' : currencyCode}</Unit>
            </TopInputContainer>
            {!isTopUp && (
              <RemainingContainer>
                <RemainingWrapper value={loading ? '' : formatMsatToSat(balance - selectedValue)} isHorizontal />
              </RemainingContainer>
            )}
          </PrimaryCurrency>
        </Dials>
      </ScrollView>
      <KeyboardContainer>
        <Button
          wrapperStyles={{
            marginBottom: spacing.base * 3,
          }}
          onPress={() => (cta?.action ? cta.action(selectedValue) : previewCashOut())}
          label={cta?.label || 'Preview Withdrawal'}
          disable={!!error}
          type={PRIMARY_BUTTON}
        />
        {!!error && isTopUp && <ErrorLabel>{error}</ErrorLabel>}
        {!onlyKeyboard && (
          <TouchableOpacity
            style={{
              marginBottom: spacing.base * 2,
            }}
            onPress={closeKeyboard}
          >
            <OpenKeyboardLabel>Close Keyboard</OpenKeyboardLabel>
          </TouchableOpacity>
        )}
        <Keyboard shouldShake unit={keyboard.unit} handleShake={handleShake} setKeyboardAmount={handleAddDigit} />
      </KeyboardContainer>
    </Wrapper>
  );
};
