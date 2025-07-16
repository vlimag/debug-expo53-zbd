/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';
import Animated, { FadeIn } from 'react-native-reanimated';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { CashoutCard } from '../components/cash-out/card';

// Constants
import { ICONS } from '../constants/icons';
import { spacing, typo } from '../theme';
import { US_CODE } from '../constants/location';
import { RESIZE_COVER } from '../constants/image';
import images from '../theme/images';
import {
  BINANCE_SUMMARY_ROUTE,
  CASH_APP_SUMMARY_ROUTE,
  CASH_OUT_RADIAL_ROUTE,
  LN_ADDRESS_DEPOSIT_ROUTE,
  LN_DEPOSIT_ROUTE,
  LOCATION_SETTINGS_ROUTE,
} from '../constants/routes';

// Services & Utils
import { goBack, navigate } from '../router/navigation-service';
import { getLocationData } from '../utils/location';
import { toastError } from '../utils/toast';

// Hooks
import { usePreferences } from '../hooks/query/usePreferences';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useScreen } from '../hooks/useScreen';

const Header = styled.Text`
  font-size: ${typo.size.large}px;
  text-align: center;
  font-family: ${typo.main.whyteSuper};
  line-height: 34px;
  padding-top: 20px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const BaseText = styled.Text`
  text-align: center;
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CardWrapper = styled.ScrollView<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth}px;
  padding: 0 ${spacing.base * 2}px;
  margin-top: 15px;
`;

const FlagImg = styled(Animated.Image)`
  width: 30px;
  height: 30px;
  border-radius: 200px;
`;

export const DepositScreen = () => {
  const { screenWidth } = useScreen();
  const { preferences } = usePreferences();
  const [location, setLocation] = useState(null);
  useAndroidBackButton();

  const getLocation = async () => {
    if (!preferences?.country) return;
    const locationData = await getLocationData(preferences?.country);
    setLocation(locationData);
  };

  const handleLocationPress = useCallback(() => {
    navigate(LOCATION_SETTINGS_ROUTE);
  }, []);

  useEffect(() => {
    getLocation();
  }, [preferences]);

  const handleCashApp = () => {
    navigate(CASH_OUT_RADIAL_ROUTE, {
      partner: {
        logo: images.cashAppLogo,
      },
      isTopUp: true,
      onlyKeyboard: true,
      cta: {
        label: 'Continue',
        action: (selectedValue) => {
          if (!selectedValue) return toastError('You must select a value greater than 0.');
          return navigate(CASH_APP_SUMMARY_ROUTE, {
            selectedValue,
          });
        },
      },
    });
  };

  const handleBinance = () => {
    navigate(CASH_OUT_RADIAL_ROUTE, {
      partner: {
        logo: images.binance,
      },
      isTopUp: true,
      onlyKeyboard: true,
      cta: {
        label: 'Continue',
        action: (selectedValue) => {
          if (!selectedValue) return toastError('You must select a value greater than 0.');
          return navigate(BINANCE_SUMMARY_ROUTE, {
            selectedValue,
          });
        },
      },
    });
  };

  const handleLn = () => {
    navigate(CASH_OUT_RADIAL_ROUTE, {
      partner: {
        logo: images.lnNetwork,
      },
      isTopUp: true,
      onlyKeyboard: true,
      cta: {
        label: 'Continue',
        action: (selectedValue) => {
          if (!selectedValue) return toastError('You must select a value greater than 0.');
          return navigate(LN_DEPOSIT_ROUTE, {
            selectedValue,
          });
        },
      },
    });
  };

  const handleLnAddress = () => navigate(LN_ADDRESS_DEPOSIT_ROUTE);

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        RightComp={() =>
          location?.flag_image?.url ? (
            <TouchableOpacity onPress={handleLocationPress}>
              <FlagImg
                entering={FadeIn}
                source={{
                  uri: location.flag_image.url,
                }}
                resizeMode={RESIZE_COVER}
              />
            </TouchableOpacity>
          ) : null
        }
        title="Deposit"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
      />
      <TopPadding />

      <Header>DEPOSIT</Header>
      <BaseText>Select a method to deposit sats</BaseText>

      <CardWrapper $screenWidth={screenWidth}>
        {location?.iso_alpha_2_code === US_CODE ? (
          <CashoutCard
            secBg
            isSuggested
            title="Cash App"
            hideRightIcon
            wrapperStyles={{
              marginBottom: spacing.base * 2,
            }}
            description="Transfer from your Bitcoin balance."
            logo={images.cashAppLogo}
            onPress={handleCashApp}
          />
        ) : (
          <CashoutCard
            secBg
            title="Binance"
            hideRightIcon
            wrapperStyles={{
              marginBottom: spacing.base * 2,
            }}
            description="Transfer from your Bitcoin balance."
            logo={images.binance}
            onPress={handleBinance}
          />
        )}
        <CashoutCard
          secBg
          title="Lightning Network"
          hideRightIcon
          wrapperStyles={{
            marginBottom: spacing.base * 2,
          }}
          description="Transfer from your Bitcoin balance."
          logo={images.lnNetwork}
          onPress={handleLn}
        />
        <CashoutCard
          secBg
          title="Lightning Address"
          hideRightIcon
          wrapperStyles={{
            marginBottom: spacing.base * 2,
          }}
          description="Transfer from your Bitcoin balance."
          logo={images.lnAddress}
          onPress={handleLnAddress}
        />
      </CardWrapper>
    </ScreenWrapperContainer>
  );
};
