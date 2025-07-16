/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { Linking } from 'react-native';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';

// Components
import { Button } from '../atoms/button';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { typo, spacing } from '../../theme';
import images from '../../theme/images';
import { RESIZE_CONTAIN } from '../../constants/image';
import { PRIMARY_BUTTON } from '../../constants/buttons';

// Redux
import { CardComponent } from './card-component';

const MainWrapper = styled.View`
  flex: 1;
  align-items: center;
  justify-content: space-between;
  padding: ${spacing.base * 3}px ${spacing.base * 3}px ${spacing.base * 5}px;
`;

const InnerWrapper = styled.View`
  align-items: center;
  width: 100%;
`;

const Logo = styled(FastImage)`
  width: 60px;
  height: 60px;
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

type Props = {
  invoiceData: Record<string, any>;
  params: Record<string, any>;
  fiatValue: number;
  isLoading: boolean;
};

export const CashAppGuide = ({ isLoading, params, fiatValue, invoiceData }: Props) => {
  return (
    <MainWrapper>
      <InnerWrapper>
        <Logo source={images.cashAppLogo} resizeMode={RESIZE_CONTAIN} />
        <Header>COMPLETE TOP UP</Header>
        <CardComponent params={params} fiatValue={fiatValue} invoiceData={invoiceData} />
        <Button
          isLoading={isLoading}
          iconRight
          isDisabled={!invoiceData?.invoiceRequest}
          wrapperStyles={{
            marginTop: spacing.base * 3,
          }}
          type={PRIMARY_BUTTON}
          label="Open Cash App"
          icon={ICONS.RMX_SHARE}
          iconType={REMIX}
          onPress={() => Linking.openURL(`https://cash.app/launch/lightning/${invoiceData?.invoiceRequest}`)}
        />
      </InnerWrapper>
      <InnerWrapper>
        <BottomTitle>Got enough sats?</BottomTitle>
        <Description>The Bitcoin balance in your Cash App must be at least as large as the amount above.</Description>
      </InnerWrapper>
    </MainWrapper>
  );
};
