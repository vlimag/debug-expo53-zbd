/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';

// Components
import { QRCode } from '../qrcode';

// Utils
import { saveToClipboard } from '../../utils/clipboard';
import { typo, spacing } from '../../theme';

// Selectors
import { selectUserLnUrl } from '../../selectors/account';

const MainWrapper = styled.ScrollView`
  flex: 1;
  padding: ${spacing.base * 3}px ${spacing.base * 3}px ${spacing.base * 5}px;
`;

const QRCodeContainer = styled.View`
  display: flex;
  flex-direction: column;
  z-index: 10;
  align-items: center;
`;

const QRCodeContent = styled.View`
  padding: 4px;
  background-color: white;
  border-radius: 6px;
`;

const ShareButton = styled.TouchableOpacity`
  width: ${228 + spacing.base * 2}px;
  height: 50px;
  margin-top: 21px;
  margin-bottom: 30px;
  border: 1px solid ${({ $theme }) => $theme.colors?.textPrimary};
  border-radius: 2px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ButtonText = styled.Text`
  color: ${({ $theme }) => $theme.colors?.textPrimary};
  font-size: 14px;
  font-family: ${typo.main.whyteBold};
`;

const InnerWrapper = styled.View`
  align-items: center;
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
  margin-top: ${spacing.base * 2}px;
  color: ${({ theme }) => theme.colors.neutralText};
  text-align: center;
`;

const BottomTitle = styled(Header)`
  font-size: 18px;
`;

export const MyLnUrl = () => {
  const lnurl = useSelector(selectUserLnUrl);
  const theme = useTheme();
  return (
    <MainWrapper>
      <InnerWrapper>
        <QRCodeContainer>
          <QRCodeContent>
            <QRCode size={228} logoSize={85} value={lnurl} />
          </QRCodeContent>
          <ShareButton $theme={theme} onPress={() => saveToClipboard(lnurl, 'Copied address to clipboard.')}>
            <ButtonText $theme={theme}>Copy LNURL address</ButtonText>
          </ShareButton>
        </QRCodeContainer>
      </InnerWrapper>
      <InnerWrapper>
        <InnerWrapper>
          <BottomTitle>SCAN OR COPY INVOICE</BottomTitle>
          <Description>
            Deposit Bitcoin from any wallet with support for the Bitcoin Lightning network by scanning the QR code or
            pasting the invoice into the wallet
          </Description>
        </InnerWrapper>
      </InnerWrapper>
    </MainWrapper>
  );
};
