/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';
import { Linking, Platform, TouchableOpacity, View } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { Button } from '../components/atoms/button';

// Utils
import { capitalizeAllWords } from '../utils/string';
import { goBack, navigate } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { handlePasteInvoice } from '../utils/cash-out';

// Constants
import { ICONS, REMIX } from '../constants/icons';
import { PLATFORM_IOS } from '../constants/platform';
import { typo, spacing, vars, colors } from '../theme';
import images from '../theme/images';
import { HOME_ROUTE } from '../constants/routes';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../constants/buttons';
import { RESIZE_CONTAIN } from '../constants/image';
import { DARK_THEME } from '../constants/themes';
import { CASHAPP_GUIDE_WRAPPER_ID } from '../constants/tests';
import {
  BULLET_POINT,
  CASHOUT_GUIDE_CTA,
  CASHOUT_GUIDE_IMAGE,
  CASHOUT_OPTIONS,
  CashoutType,
  thirdyPartyCashoutGuide,
} from '../constants/cash-out';

// Redux
import { selectTheme } from '../selectors/theme';
import { selectWallet } from '../selectors/wallet';

// Hooks
import { useScreen } from '../hooks/useScreen';

// Assets
import coinbase from '../assets/images/coinbase.png';

const CancelLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Header = styled.Text`
  font-size: 28px;
  color: ${({ theme }) => theme.colors.defaultText};
  font-family: ${typo.main.medium};
  letter-spacing: 1px;
  text-align: center;
`;

const Description = styled.Text`
  margin-top: ${spacing.base}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
`;

const Wrapper = styled.View`
  padding: ${spacing.base * 3}px;
  flex: 1;
`;

const NumberWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  border-radius: 200px;
  width: 25px;
  height: 25px;
  margin-right: ${spacing.base}px;
  background-color: ${colors.magicBlue};
`;

const NumberLabel = styled.Text`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteRegular};
  color: ${colors.white};
`;

const RowWrapper = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  justify-content: flex-start;
  align-items: flex-start;
  padding-top: ${({ $isFirst }) => ($isFirst ? spacing.base * 2 : 0)}px;
  margin-bottom: ${spacing.base * 2}px;
`;

const RowDescription = styled.Text`
  flex: 1;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const InfoWrapper = styled.View<{ $screenHeight: number }>`
  padding: 0 ${spacing.base * 3}px;
  background-color: ${({ theme }) => theme.colors.background5};
  align-items: center;
  border-radius: ${vars.borderRadius}px;
  margin: ${spacing.base * 3}px 0;
  max-height: ${({ $screenHeight }) => $screenHeight - 350}px;
`;

const CashAppImg = styled(FastImage)`
  width: 100%;
  height: 60px;
  margin-bottom: ${spacing.base * 3}px;
`;

type RowProps = {
  number: number;
  description: string;
  isFirst?: Boolean;
};

const Row = ({ number, description, isFirst }: RowProps) => (
  <RowWrapper $isFirst={isFirst}>
    <NumberWrapper>
      <NumberLabel>{number}</NumberLabel>
    </NumberWrapper>
    <RowDescription>{description}</RowDescription>
  </RowWrapper>
);

type Props = {
  route: Record<string, any>;
};

export const ThirdPartyCashoutGuide = ({ route }: Props) => {
  const { screenHeight } = useScreen();
  const { params } = route || {};
  const { partner } = params || {};
  const elements = thirdyPartyCashoutGuide[partner?.type] || [];
  const theme = useSelector(selectTheme);
  const wallet = useSelector(selectWallet);
  useAndroidBackButton();
  const CancelFlow = useCallback(
    () => (
      <TouchableOpacity onPress={() => navigate(HOME_ROUTE)}>
        <CancelLabel>Cancel</CancelLabel>
      </TouchableOpacity>
    ),
    []
  );
  const handleElement = useCallback((el: Record<string, any>, index: number) => {
    if (el.type === BULLET_POINT)
      return <Row key={index} isFirst={index === 0} number={el.number} description={el.copy} />;
    if (el.type === CASHOUT_GUIDE_IMAGE)
      return <CashAppImg key={index} source={el.source} resizeMode={RESIZE_CONTAIN} />;
    if (el.type === CASHOUT_GUIDE_CTA)
      return (
        <Button
          key={index}
          label={el.copy}
          wrapperStyles={[
            theme.type === DARK_THEME
              ? {
                  borderColor: theme.colors.textPrimary,
                  borderWidth: 1,
                }
              : {},
            {
              marginBottom: spacing.base * 2,
              height: 48,
              backgroundColor: 'transparent',
              padding: 0,
              justifyContent: 'center',
            },
          ]}
          labelStyles={{
            color: theme.colors.textPrimary,
          }}
          onPress={() => Linking.openURL(el.url)}
          type={SECONDARY_BUTTON}
          icon={ICONS.RMX_SHARE}
          iconRight
          iconType={REMIX}
          iconColor={theme.colors.textPrimary}
        />
      );
  }, []);
  return (
    <ScreenWrapperContainer
      testID={CASHAPP_GUIDE_WRAPPER_ID}
      noBottom
      style={[
        {
          backgroundColor: theme.colors.personalSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title=""
        logo={
          partner?.image
            ? {
                uri: partner.image,
              }
            : partner?.type === CashoutType.Coinbase
            ? coinbase
            : partner?.localImage || images.cashAppLogo
        }
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        customIOSBackAction={goBack}
        RightComp={Platform.OS === PLATFORM_IOS ? CancelFlow : null}
      />
      <TopPadding />
      <Wrapper>
        <View>
          <Header>{partner?.name} Guide</Header>
          <Description>Follow instructions below to Withdraw</Description>
        </View>
        <InfoWrapper $screenHeight={screenHeight}>
          <ScrollView
            style={{
              width: '100%',
            }}
            showsVerticalScrollIndicator={false}
          >
            {elements.map((el, index) => handleElement(el, index))}
          </ScrollView>
        </InfoWrapper>
        <Button
          wrapperStyles={{
            marginBottom: spacing.base * 3,
          }}
          label="Paste and Continue"
          type={PRIMARY_BUTTON}
          onPress={() =>
            handlePasteInvoice({
              wallet,
              partnerData: {
                name:
                  partner?.name ||
                  (partner?.type === CASHOUT_OPTIONS.BINANCE
                    ? capitalizeAllWords(CASHOUT_OPTIONS.BINANCE)
                    : capitalizeAllWords(CASHOUT_OPTIONS.CASH_APP)),
                image: partner?.image || partner?.localImage,
                customOfferId: partner?.customOfferId,
              },
            })
          }
        />
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
