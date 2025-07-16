import React, { memo } from 'react';
import FastImage from '@d11/react-native-fast-image';
import styled from 'styled-components/native';

// Components
import { CardLeftIcon, CardText, SmallCard } from './styled';

// Assets
import vouchers from '../../assets/images/icon_vouchers.png';

const Icon = styled(CardLeftIcon)`
  width: 26px;
  height: 21px;
`;

export const VouchersComp = memo(
  ({ navigateVouchers }: { navigateVouchers: () => void }) => (
    <SmallCard $row onPress={navigateVouchers}>
      <Icon source={vouchers} />
      <CardText $small $noMargin>
        Redeem Vouchers
      </CardText>
    </SmallCard>
  ),
  (prevProps, nextProps) => prevProps.navigateVouchers === nextProps.navigateVouchers
);
