/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled, { useTheme } from 'styled-components/native';

// Components
import { CardComponent } from './card-component';
import { QRCode } from '../qrcode';

// Utils
import { saveToClipboard } from '../../utils/clipboard';
import { typo, spacing } from '../../theme';

const MainWrapper = styled.View`
  align-items: center;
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

type Props = {
  invoiceData: Record<string, any>;
  params: Record<string, any>;
  fiatValue: number;
};

export const DepositInvoice = ({ invoiceData, params, fiatValue }: Props) => {
  const theme = useTheme();
  return (
    <MainWrapper>
      <InnerWrapper>
        <QRCodeContainer>
          <QRCodeContent>
            {!!invoiceData && <QRCode size={228} logoSize={85} value={invoiceData?.invoiceRequest} />}
          </QRCodeContent>
          <ShareButton
            $theme={theme}
            onPress={() => saveToClipboard(invoiceData?.invoiceRequest, 'Copied invoice to clipboard')}
          >
            <ButtonText $theme={theme}>Copy Invoice</ButtonText>
          </ShareButton>
        </QRCodeContainer>
        <CardComponent params={params} fiatValue={fiatValue} invoiceData={invoiceData} />
      </InnerWrapper>
    </MainWrapper>
  );
};
