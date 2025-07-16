import React, { memo } from 'react';
import styled from 'styled-components/native';

// Components
import { CardLeftIcon, CardText, SmallCard } from './styled';

// Assets
import qrcode from '../../assets/images/icon_qrcode.png';

// Constants
import { CAMERA_ICON_ID } from '../../constants/tests';

const Icon = styled(CardLeftIcon)`
  width: 25px;
  height: 25px;
`;

export const ScanQrCodeComp = memo(
  ({ navigateScanQrCode }: { navigateScanQrCode: () => void }) => (
    <SmallCard testID={CAMERA_ICON_ID} $row onPress={navigateScanQrCode}>
      <Icon source={qrcode} />
      <CardText $small $noMargin>
        Scan a QR Code
      </CardText>
    </SmallCard>
  ),
  (prevProps, nextProps) => prevProps.navigateScanQrCode === nextProps.navigateScanQrCode
);
