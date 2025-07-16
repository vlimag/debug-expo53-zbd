import { Platform } from 'react-native';
import styled from 'styled-components/native';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { TouchableOpacity } from 'react-native-gesture-handler';
import Constants from 'expo-constants';

// Components
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { CashOutRadial } from '../components/cash-out/cash-out-radial';
import { CashOutKeyboard } from '../components/cash-out/cash-out-keyboard';

// Services & Utils
import { truncate } from '../utils/string';
import { mSatsToCurrency } from '../services/currency';
import { goBack, navigate } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { handlePartnerLogo } from '../utils/cash-out';

// Redux
import { selectTheme } from '../selectors/theme';
import { resetKeyboardData } from '../actions/keyboard';
import { selectWalletBalance } from '../selectors/wallet';

// Constants
import { ICONS } from '../constants/icons';
import { spacing, typo } from '../theme';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { CASH_OUT_MAX_ANGLE, MIN_REQUIRED } from '../constants/cash-out';
import { HOME_ROUTE, PREVIEW_CASHOUT_ROUTE } from '../constants/routes';
import { PLATFORM_IOS } from '../constants/platform';
import { CASHOUT_RADIAL_WRAPPER_ID } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const PreviewBtnContainer = styled.View`
  width: 100%;
  height: 100px;
  align-items: center;
  justify-content: center;
  padding: ${spacing.base * 3}px;
  margin-top: ${spacing.base * 3}px;
`;

const OpenKeyboardLabel = styled.Text`
  text-align: center;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CancelLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const wrapperStyles = {
  flex: 1,
  paddingHorizontal: 0,
};

type Props = {
  route: Record<string, any>;
};

export const RadialSliderScreen = ({ route }: Props) => {
  const { params } = route || {};
  const { partner, onlyKeyboard, cta, isTopUp, invoice } = params || {};
  useAndroidBackButton();
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);
  const balance = useSelector(selectWalletBalance) * 0.98; // removing 2% to consider fees

  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(isTopUp ? 0 : balance);
  const [selectedValueFiat, setSelectedValueFiat] = useState<string | number>('');
  const [value, setValue] = useState(CASH_OUT_MAX_ANGLE);

  const handleCurrency = async () => {
    const fiatValue = selectedValue ? await mSatsToCurrency(selectedValue) : 0;
    setSelectedValueFiat(fiatValue);
  };

  useEffect(() => {
    handleCurrency();
  }, [selectedValue]);

  useEffect(() => {
    const setAngle = () => {
      // Handling decimal number breaking cartesion to polar conversion
      setValue(Math.round((CASH_OUT_MAX_ANGLE * selectedValue) / balance));
    };

    isKeyboardOpen && setAngle();
  }, [selectedValue]);

  const previewCashOut = () => {
    navigate(PREVIEW_CASHOUT_ROUTE, {
      partner,
      selectedValue: parseInt(String(selectedValue / 1000)) * 1000,
      invoice,
    });
  };

  const handleGoBack = () => {
    goBack();
    dispatch(resetKeyboardData());
  };

  const CancelCashout = () => (
    <TouchableOpacity onPress={() => navigate(HOME_ROUTE)}>
      <CancelLabel>Cancel</CancelLabel>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapperContainer
      noBottom
      testID={CASHOUT_RADIAL_WRAPPER_ID}
      style={[
        wrapperStyles,
        {
          paddingBottom: isKeyboardOpen ? 30 : 16 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight : 0),
          backgroundColor: theme.colors.personalSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title={partner?.isCustom ? truncate(partner.lnAddress, 20) : ''}
        logo={!partner?.isCustom && handlePartnerLogo(partner)}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={handleGoBack}
        customIOSBackAction={handleGoBack}
        RightComp={Platform.OS === PLATFORM_IOS ? CancelCashout : null}
      />
      <TopPadding />
      {!isKeyboardOpen && !onlyKeyboard ? (
        <CashOutRadial
          balance={balance}
          value={value}
          setValue={setValue}
          selectedValueFiat={String(selectedValueFiat)}
          setSelectedValue={setSelectedValue}
        />
      ) : (
        <CashOutKeyboard
          cta={cta}
          isTopUp={isTopUp}
          invoice={invoice}
          onlyKeyboard={onlyKeyboard}
          selectedValue={selectedValue}
          setSelectedValue={setSelectedValue}
          balance={balance}
          partner={partner}
          closeKeyboard={() => setIsKeyboardOpen(false)}
        />
      )}
      {!isKeyboardOpen && !onlyKeyboard && (
        <>
          <PreviewBtnContainer>
            <Button
              isDisabled={balance < MIN_REQUIRED * 0.98}
              onPress={cta?.action || previewCashOut}
              label={cta?.label || 'Preview Withdrawal'}
              type={PRIMARY_BUTTON}
            />
          </PreviewBtnContainer>
          {balance > MIN_REQUIRED * 0.98 && (
            <TouchableOpacity onPress={() => setIsKeyboardOpen(!isKeyboardOpen)}>
              <OpenKeyboardLabel>Open Keyboard</OpenKeyboardLabel>
            </TouchableOpacity>
          )}
        </>
      )}
    </ScreenWrapperContainer>
  );
};
