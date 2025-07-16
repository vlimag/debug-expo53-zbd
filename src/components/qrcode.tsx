import QRCodeSVG from 'react-native-qrcode-svg';
import React from 'react';
import styled from 'styled-components/native';

// Hooks
import { useScreen } from '../hooks/useScreen';
import { withTheme } from '../containers/with-theme';
import zbdLogo from '../assets/images/zeb/qr-zbd.png';

export type QRCodeProps = {
  size: number;
  value: string;
  theme: Record<string, any>;
  logoSize: number;
};
const Wrapper = styled.View`
  border-width: 6px;
  border-color: white;
  border-style: solid;
`;

const QRCodeComponent = ({ value, theme, logoSize = 100, size }: QRCodeProps) => {
  const { screenWidth } = useScreen();
  const defaultSize = screenWidth * 0.8;
  const qrSize = size || defaultSize;

  return (
    <Wrapper>
      <QRCodeSVG
        value={value}
        logo={zbdLogo}
        size={qrSize}
        logoMargin={3}
        logoSize={logoSize}
        color={theme.colors.qrCodeContent}
        backgroundColor={theme.colors.qrCodeBackground}
        logoBackgroundColor={'transparent'}
      />
    </Wrapper>
  );
};

export const QRCode: any = withTheme(QRCodeComponent);
