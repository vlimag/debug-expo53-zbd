/**
 * Copyright (c) Zebedee, Inc.
 *
 * AboutLightningAddress screen – shows the user’s current Lightning
 * address, lets them copy / edit it, and explains what Lightning
 * Addresses & the Lightning Network are.
 */

import React, { useCallback } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { ScrollView } from 'react-native-gesture-handler';
import { Platform, KeyboardAvoidingView } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useSelector } from 'react-redux';

// Components
import { NavBarContainer } from '../../containers/nav-bar';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { TopPadding } from '../../components/atoms/top-padding';
import { BoldLabel, PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { Icon } from '../../components/icon';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

// Utils
import { goBack, navigate } from '../../router/navigation-service';
import { toastSuccess } from '../../utils/toast';

// Constants
import { colors, spacing, typo } from '../../theme';
import { ICONS, REMIX } from '../../constants/icons';
import { PLATFORM_IOS } from '../../constants/platform';
import { CHANGE_GAMERTAG } from '../../constants/routes';
import { RESIZE_CONTAIN } from '../../constants/image';
import { LIGHTING_ADDRESS_SCREEN_ID } from '../../constants/tests';

// Selectors
import { selectUserLNAddress } from '../../selectors/account';

// Assets
import cashAppLogo from '../../assets/images/ln-supporters/cash-app.png';
import bitrefillLogo from '../../assets/images/ln-supporters/bitrefill.png';
import bipaLogo from '../../assets/images/ln-supporters/bipa.png';
import bitnobLogo from '../../assets/images/ln-supporters/bitnob.png';

import pouchLogo from '../../assets/images/ln-supporters/pouch.png';
import coinCornerLogo from '../../assets/images/ln-supporters/coin-corner.png';
import fountainLogo from '../../assets/images/ln-supporters/fountain.png';
import primalLogo from '../../assets/images/ln-supporters/primal.png';

import wavlakeLogo from '../../assets/images/ln-supporters/wavlake.png';
import geyserLogo from '../../assets/images/ln-supporters/geyser.png';

const ScrollWrapper = styled(ScrollView).attrs({
  contentContainerStyle: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    paddingHorizontal: spacing.base * 3,
    paddingVertical: spacing.base * 3,
    gap: spacing.base * 2,
  },
})``;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.large1}px;
  text-align: center;
`;

const AddressPill = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${colors.lime};
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.primaryLabel};
  padding: ${spacing.base * 1.2}px;
  width: 100%;
`;

const AddressText = styled(PrimaryLabel)`
  font-size: ${typo.size.medium}px;
  color: ${colors.blackBlue};
  flex: 1;
  text-align: center;
`;

const EditLink = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  margin-top: ${spacing.base}px;
`;

const EditText = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-left: ${spacing.base}px;
`;

const QuestionContainer = styled.View`
  margin-top: ${spacing.base * 2}px;
`;

const QuestionTitle = styled(BoldLabel)`
  font-size: ${typo.size.medium2}px;
  text-align: center;
`;

const QuestionDesc = styled(PrimaryLabel)`
  font-size: ${typo.size.medium}px;
  text-align: center;
  margin-top: ${spacing.base}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SupportedRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${spacing.base * 2}px;
  margin-top: -${spacing.base}px;
  padding: 0 ${spacing.base * 4}px;
`;

const SupportedImg = styled.Image`
  width: ${({ size }) => size}px;
  height: ${({ size }) => size}px;
  border-radius: 100px;
`;

const SUPPORTED_APP_ICONS = [
  cashAppLogo,
  bitrefillLogo,
  bipaLogo,
  bitnobLogo,
  pouchLogo,
  coinCornerLogo,
  fountainLogo,
  primalLogo,
  wavlakeLogo,
  geyserLogo,
];

export const AboutLightningAddress = () => {
  const theme = useTheme();
  const lnAddress = useSelector(selectUserLNAddress);

  const handleCopy = useCallback(() => {
    Clipboard.setString(lnAddress);
    toastSuccess('Copied to clipboard');
  }, []);

  const handleEdit = useCallback(() => {
    navigate(CHANGE_GAMERTAG);
  }, []);

  useAndroidBackButton();

  const renderNavBar = () => (
    <NavBarContainer leftIconOnPress={goBack} title="About Lightning Address" leftIconName={ICONS.ARROW_LEFT} />
  );

  return (
    <ScreenWrapperContainer theme={theme}>
      {renderNavBar()}
      <TopPadding />
      <KeyboardAvoidingView behavior={Platform.OS === PLATFORM_IOS ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollWrapper testID={LIGHTING_ADDRESS_SCREEN_ID}>
          <Title>{'Your Lightning\nAddress'}</Title>

          <AddressPill onPress={handleCopy}>
            <AddressText numberOfLines={1}>{lnAddress}</AddressText>
            <Icon name={ICONS.CLIPBOARD} size={20} />
          </AddressPill>

          <EditLink onPress={handleEdit}>
            <Icon name={ICONS.RMX_PENCIL} type={REMIX} size={16} />
            <EditText>Edit Lightning Address</EditText>
          </EditLink>
          <QuestionContainer>
            <QuestionTitle>What’s a ⚡ Lightning Address?</QuestionTitle>
            <QuestionDesc>Use your Lightning Address to send and receive Bitcoin as easy as an email.</QuestionDesc>
          </QuestionContainer>
          <QuestionContainer>
            <QuestionTitle>What’s the ⚡ Lightning Network?</QuestionTitle>
            <QuestionDesc>
              The Bitcoin Lightning Network lets users send fast, low-cost Bitcoin payments off-chain.
            </QuestionDesc>
          </QuestionContainer>

          <QuestionDesc style={{ marginBottom: spacing.base * 2 }}>Supported by:</QuestionDesc>

          <SupportedRow>
            {SUPPORTED_APP_ICONS.map((src, idx) => (
              <SupportedImg key={idx} source={src} size={30} resizeMode={RESIZE_CONTAIN} />
            ))}
          </SupportedRow>
        </ScrollWrapper>
      </KeyboardAvoidingView>
    </ScreenWrapperContainer>
  );
};
