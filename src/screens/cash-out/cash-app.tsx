/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Libraries
import React, { useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';
import { ScrollView } from 'react-native-gesture-handler';
import { Platform, KeyboardAvoidingView } from 'react-native';

// Components
import { Button } from '../../components/atoms/button';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { LNAddressCheck } from '../../components/cash-out/ln-address-check';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { Icon } from '../../components/icon';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

// Utils
import { goBack, navigate } from '../../router/navigation-service';
import { getCashTag, storeCashTag } from '../../utils/cash-out';

// Constants
import { spacing, typo, vars } from '../../theme';
import { ICONS, REMIX } from '../../constants/icons';
import { PRIMARY_BUTTON, TRANSPARENT_BUTTON } from '../../constants/buttons';
import { PLATFORM_IOS } from '../../constants/platform';
import { RESIZE_CONTAIN } from '../../constants/image';
import { ABOUT_LIGHTNING_ADDRESS_ROUTE, CASH_OUT_RADIAL_ROUTE } from '../../constants/routes';
import images from '../../theme/images';

// Assets
import headerImg from '../../assets/images/cashout/cash-app/cash-app-header.png';

const ScrollViewWrapper = styled(ScrollView)``;

const Logo = styled.Image`
  width: 113px;
  height: 97px;
  margin: -${spacing.base * 5}px 0 ${spacing.base * 2}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
  text-align: center;
`;

const Description = styled(Title)`
  font-size: ${typo.size.middle}px;
`;

const BoldContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin: ${spacing.base * 2}px 0 ${spacing.base}px;
`;

const DescriptionBold = styled(Title)`
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteBold};
`;

const scrollViewStyles = {
  alignItems: 'center',
  width: '100%',
  paddingHorizontal: spacing.base * 3,
  paddingVertical: spacing.base * 6,
  gap: spacing.base * 3,
};

const CheckContainer = styled.View`
  width: 100%;
  padding: ${spacing.base * 2}px 0;
`;

const ContentContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${vars.borderRadius}px;
  padding: ${spacing.base * 3}px;
  justify-content: center;
  align-items: center;
  width: 100%;
`;

const CASH_APP_DOMAIN = '@cash.app';

export const CashOutToCashApp = () => {
  const theme = useTheme();

  const handleStoredCashTag = async () => {
    const storedTag = await getCashTag();
    if (storedTag) {
      setState((prevState) => ({
        ...prevState,
        addr: storedTag,
      }));
    }
  };

  useEffect(() => {
    handleStoredCashTag();
  }, []);

  const [state, setState] = useState({
    error: null,
    currentGamertag: '',
    isLoading: false,
    isAvailable: true,
    isCurrentGamerTag: false,
    addr: '',
  });

  useAndroidBackButton();

  const renderNavBar = () => (
    <NavBarContainer leftIconOnPress={goBack} title="Confirm your $Cashtag" leftIconName={ICONS.ARROW_LEFT} />
  );

  const handleLink = () => {
    storeCashTag({ tag: state.addr });
    navigate(CASH_OUT_RADIAL_ROUTE, {
      partner: {
        lnAddress: `${state.addr}${CASH_APP_DOMAIN}`,
        logo: images.cashAppLogo,
      },
    });
  };

  return (
    <ScreenWrapperContainer theme={theme}>
      {renderNavBar()}
      <TopPadding />
      <KeyboardAvoidingView
        behavior={Platform.OS === PLATFORM_IOS ? 'padding' : 'height'}
        style={{
          flex: 1,
        }}
      >
        <ScrollViewWrapper contentContainerStyle={scrollViewStyles}>
          <ContentContainer>
            <Logo resizeMode={RESIZE_CONTAIN} source={headerImg} />
            <Title>Cash out to Cash App</Title>
            <CheckContainer>
              <LNAddressCheck
                state={state}
                setState={setState}
                addr={state.addr}
                domain={CASH_APP_DOMAIN}
                hideDomain
                placeholder="Enter your $Cashtag"
                isCashApp
              />
            </CheckContainer>
            <Button
              onPress={handleLink}
              label="Next"
              type={PRIMARY_BUTTON}
              isDisabled={!state.isAvailable || state.isLoading || state.error || !state.addr}
            />
          </ContentContainer>
          <ContentContainer>
            <Title style={{ fontSize: typo.size.medium3 }}>Your $Cashtag is now a lightning address!</Title>
            <BoldContainer>
              <DescriptionBold>What's the </DescriptionBold>
              <Icon name={ICONS.RMX_FLASHLIGHT} type={REMIX} size={18} />
              <DescriptionBold>lightning network?</DescriptionBold>
            </BoldContainer>
            <Description>
              The Bitcoin Lightning Network lets you send fast, low-cost Bitcoin payments off-chain.
            </Description>
            <Button
              type={TRANSPARENT_BUTTON}
              label="Learn More"
              onPress={() => navigate(ABOUT_LIGHTNING_ADDRESS_ROUTE)}
              labelStyles={{ color: theme.colors.textPrimary }}
              wrapperStyles={{ marginBottom: -spacing.base }}
            />
          </ContentContainer>
        </ScrollViewWrapper>
      </KeyboardAvoidingView>
    </ScreenWrapperContainer>
  );
};
