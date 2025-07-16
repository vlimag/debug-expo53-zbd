import React, { memo } from 'react';
import { useSelector } from 'react-redux';
import { View } from 'react-native';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { VouchersComp } from './vouchers';

// Components
import { SatsConverterToolCard } from '../sats-converter/sats-converter-home-card';
import { CardTitle } from './styled';
import { ScanQrCodeComp } from './scan-qrcode';
import { TransactionsComp } from './transactions';

// Constants
import { spacing } from '../../theme';
import { RESTRICTED_FEATURES } from '../../constants/compliance';

// Selectors
import { selectWalletStateConfig } from '../../selectors/wallet';

// Types
import { ChartRanges } from '../../types/btc-chart';
import { BtcChartDataType } from '../../types/launch-data';
import { BtcPriceComp } from './btc-price';

const ToolsWrapper = styled.View`
  display: flex;
  gap: ${spacing.regular}px;
`;

export const ToolsComp = memo(
  ({
    btcChartData,
    navigateVouchers,
    navigateTransactions,
    navigateScanQrCode,
  }: {
    btcChartData: BtcChartDataType;
    navigateVouchers: () => void;
    navigateTransactions: () => void;
    navigateScanQrCode: () => void;
  }) => {
    const complianceConfig = useSelector(selectWalletStateConfig);
    return (
      <View key={'tools'} style={{ marginHorizontal: spacing.base * 3 }}>
        <CardTitle>Wallet</CardTitle>
        <ToolsWrapper>
          {btcChartData?.data?.[ChartRanges.OneDay] && <BtcPriceComp />}
          <SatsConverterToolCard />
          <TransactionsComp navigateTransactions={navigateTransactions} />
          {complianceConfig[RESTRICTED_FEATURES.SCAN_QR] && <ScanQrCodeComp navigateScanQrCode={navigateScanQrCode} />}
          {complianceConfig[RESTRICTED_FEATURES.CREATE_REDEEM_VOUCHERS] && (
            <VouchersComp navigateVouchers={navigateVouchers} />
          )}
        </ToolsWrapper>
      </View>
    );
  }
);
