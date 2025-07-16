/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState } from 'react';
import { ActivityIndicator, Platform, TouchableOpacity } from 'react-native';
import styled, { useTheme } from 'styled-components/native';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { AmountSimple } from '../../components/amount-simple';
import { Confirmation } from '../../components/buy-btc-confirmation';
import { Button } from '../../components/atoms/button';

// Utils
import { goBack, navigate } from '../../router/navigation-service';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { toastError } from '../../utils/toast';

// Constants
import { ICONS } from '../../constants/icons';
import { spacing } from '../../theme';
import { BANXA_CHECKOUT_ROUTE, WALLET_ROUTE } from '../../constants/routes';
import { RESIZE_CONTAIN } from '../../constants/image';
import { PLATFORM_ANDROID } from '../../constants/platform';

// Hooks
import { useBanxaRate } from '../../hooks/query/useBanxaRate';
import { useScreen } from '../../hooks/useScreen';

// Types
import { ButtonTypes } from '../../types/components/atoms/button';

// Assets
import banxa from '../../assets/images/buybtc/banxa.png';

const Wrapper = styled.View<{ $screenHeight: number }>`
  padding: 15px 30px 15px 30px;
  flex: 1;
  height: ${({ $screenHeight }) => $screenHeight}px;
  justify-content: space-between;
`;

const BodyWrapper = styled.View`
  flex: 1;
`;

const CancelLabel = styled(PrimaryLabel)`
  font-weight: bold;
  font-size: 18px;
`;

const ButtonWrapper = styled.View`
  margin-bottom: ${spacing.base * 2}px;
`;

const BanxaLogo = styled.Image`
  height: 12px;
  width: 64px;
  margin-left: 5px;
  margin-top: ${Platform.OS === PLATFORM_ANDROID ? 3 : 0}px;
`;

export const BuyBitcoinBanxa = () => {
  const { screenHeight } = useScreen();
  const theme = useTheme();
  const [fiatValue, setFiatValue] = useState<number>(0);
  const [confirmStep, setConfirmStep] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);

  const {
    data,
    refetch,
    isLoading: isBanxaLoading,
  } = useBanxaRate({
    refetchEnabled: confirmStep,
    amount: fiatValue,
  });

  const backHandler = () => {
    if (confirmStep) {
      setConfirmStep(false);
      return;
    }
    goBack();
  };

  useAndroidBackButton(backHandler);

  const handleButtonAction = async () => {
    setLoading(true);
    await refetch();

    if (!data?.minAmount) {
      setLoading(false);
      toastError('Failed to load wallet limits.');
      return;
    }

    if (parseFloat(fiatValue.toString()) < parseFloat(data?.minAmount)) {
      setLoading(false);
      toastError('Amount entered is below the minimum');
      return;
    }

    if (parseFloat(fiatValue.toString()) > parseFloat(data?.maxAmount)) {
      setLoading(false);
      toastError('Amount entered is above the maxiumum');
      return;
    }

    if (data?.bitcoinPrice && data?.satsAmount) {
      setLoading(false);
      setConfirmStep(true);
    } else {
      toastError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    navigate(BANXA_CHECKOUT_ROUTE, {
      fiatValue,
      satsValue: 0,
    });
  };

  const buttonLabel = () => {
    if (loading || isBanxaLoading) return <ActivityIndicator size="small" />;
    if (confirmStep) return 'Proceed to Checkout on';
    return 'Next';
  };

  const CancelComponent = () => (
    <TouchableOpacity onPress={() => navigate(WALLET_ROUTE)}>
      <CancelLabel>Cancel</CancelLabel>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        title="Buy Bitcoin"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={backHandler}
        leftIconColor={theme.colors.textPrimary}
        RightComp={confirmStep ? CancelComponent : undefined}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <Wrapper $screenHeight={screenHeight}>
        <BodyWrapper>
          {confirmStep ? (
            <Confirmation
              fiatValue={fiatValue}
              refetch={refetch}
              satsValue={data?.satsAmount}
              btcPrice={data?.bitcoinPrice}
            />
          ) : (
            <AmountSimple onSetFiat={setFiatValue} minAmountFiat={data?.minAmount} maxAmountFiat={data?.maxAmount} />
          )}
        </BodyWrapper>
        <>
          <ButtonWrapper>
            <Button
              type={ButtonTypes.MAGIC_BLUE_BUTTON}
              isDisabled={
                fiatValue < parseFloat(data?.minAmount) ||
                parseFloat(data?.minAmount) >= parseFloat(data?.maxAmount) ||
                loading ||
                isBanxaLoading
              }
              label={buttonLabel()}
              onPress={confirmStep ? handleCheckout : handleButtonAction}
            >
              {confirmStep && <BanxaLogo resizeMode={RESIZE_CONTAIN} source={banxa} />}
            </Button>
          </ButtonWrapper>
        </>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
