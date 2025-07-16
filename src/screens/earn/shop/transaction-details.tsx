/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { useCallback, useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { ScrollView, StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

// Utils
import { formatDateTimeFull } from '../../../utils/datetime';
import { formatFiat, formatMsatToSat } from '../../../utils/amounts';
import { goBack, navigate } from '../../../router/navigation-service';
import { saveToClipboard } from '../../../utils/clipboard';
import { toastSuccess } from '../../../utils/toast';

// Components
import { ScreenWrapperContainer } from '../../../containers/screenWrapper';
import { TopPadding } from '../../../components/atoms/top-padding';
import { NavBarContainer } from '../../../containers/nav-bar';
import { Icon } from '../../../components/icon';
import { BoldLabel, PrimaryLabel } from '../../../components/atoms/styled-atoms/styled';
import { SectionTitle } from '../../../components/section-title';
import {
  BrandLargeImage,
  BrandLogoWrapper,
  DetailsBody,
  DetailsWrapper,
  HeaderContainer,
  StatusIconWrapper,
  StatusText,
  StatusWrapper,
} from '../../../components/earn/finfare/offer/styled';

// Hooks
import { useAndroidBackButton } from '../../../hooks/useAndroidBackButton';

// Constants
import { ICONS, REMIX } from '../../../constants/icons';
import {
  FinfareTransactionStatus,
  FinfareOfferLocationDescriptionMap,
  FinfareTransactionDescriptionMap,
} from '../../../constants/shopping';
import { typo, spacing, colors } from '../../../theme';

// Services
import { currencyToMsats } from '../../../services/currency';

// Types
import { ShoppingTransactionType } from '../../../types/shopping/user';
import { Button } from '../../../components/atoms/button';
import { ButtonTypes } from '../../../types/components/atoms/button';
import { SHOPPING_OFFER_ROUTE } from '../../../constants/routes';

// Analytics
import { trackOpenFinfareOfferScreen } from '../../../analytics/mixpanel/events';

const PAGE_TITLE = 'Shopping Activity';

const styles = StyleSheet.create({
  sectionTitleWrapperStyle: { alignItems: 'center', justifyContent: 'flex-start', gap: spacing.base },
});

const DetailsTable = styled.View`
  gap: 4px;
`;

const FlexRow = styled.View`
  flex-flow: row;
  gap: ${spacing.base}px;
`;

const OfferName = styled(BoldLabel)`
  font-size: ${typo.size.medium2}px;
`;

const ViewDetails = styled.TouchableOpacity`
  gap: ${spacing.base / 2}px;
  flex-flow: row;
  align-items: center;
`;

const PayoutAmounts = styled.View`
  gap: ${spacing.base / 2}px;
  align-items: center;
`;

const BoldStatusText = styled(StatusText)`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.medium}px;
  color: ${colors.dark};
`;

const StyledStatusWrapper = styled(StatusWrapper)<{ $background: string }>`
  background: ${({ $background }) => $background};
  padding: ${spacing.base / 1.5}px ${spacing.regular}px;
  border-radius: 50px;
`;

const ButtonWrapper = styled.View`
  padding: 0 ${spacing.base * 2.5}px;
`;

const SecondaryAmount = ({ status, userRevenue }: { status: FinfareTransactionStatus; userRevenue: number }) => {
  const showComponent = [FinfareTransactionStatus.earned, FinfareTransactionStatus.pending].includes(status);
  const fiatCashback = `${formatFiat(userRevenue)} cashback`;
  const [sats, setSats] = useState<number>(0);

  const handleSats = async () => {
    const estimateMsats = await currencyToMsats(userRevenue);
    setSats(estimateMsats);
  };

  useEffect(() => {
    if (!showComponent) return;
    handleSats();
  }, [showComponent]);

  if (!showComponent) return null;

  return (
    <PrimaryLabel>
      {status === FinfareTransactionStatus.pending ? `${formatMsatToSat(sats)} sats estimated payout*` : fiatCashback}
    </PrimaryLabel>
  );
};

const StatusComponent = ({ status }: { status: FinfareTransactionStatus }) => {
  let iconName: string;
  let iconBg: string;

  switch (status) {
    case FinfareTransactionStatus.pending: {
      iconName = ICONS.RMX_CLOCK_FILLED;
      iconBg = colors.orange;
      break;
    }
    case FinfareTransactionStatus.earned: {
      iconName = ICONS.RMX_CHECK;
      iconBg = colors.lime;
      break;
    }
    case FinfareTransactionStatus.cancelled:
    default: {
      iconName = ICONS.RMX_CLOSE;
      iconBg = colors.red3;
      break;
    }
  }

  return (
    <StyledStatusWrapper $background={iconBg}>
      <StatusIconWrapper $background={iconBg}>
        <Icon name={iconName} type={REMIX} color={colors.dark} size={14} />
      </StatusIconWrapper>
      <BoldStatusText>{FinfareTransactionDescriptionMap[status]}</BoldStatusText>
    </StyledStatusWrapper>
  );
};

const copyToClipboard = async ({ txId }: { txId: string }) => {
  await saveToClipboard(txId);
  toastSuccess('Transaction id copied to clipboard');
};

export const ShoppingTransactionDetailsScreen = ({
  route,
}: {
  route: { params: { transaction: ShoppingTransactionType } };
}) => {
  const { transaction } = route.params;
  const theme = useTheme();
  useAndroidBackButton();

  if (!transaction) goBack();

  const fiatCashback = `${formatFiat(transaction.user_revenue_usd)} Cashback`;
  const satsPayout = `${formatMsatToSat(transaction.zbd_tx_amount)} sats`;

  const Nabvar = useCallback(
    () => (
      <NavBarContainer
        title={PAGE_TITLE}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
      />
    ),
    [theme]
  );

  const shopNowHandler = useCallback(() => {
    trackOpenFinfareOfferScreen({
      offer_name: transaction.offer_name,
      brand_name: transaction.brand_name,
      offer_url: 'not-available',
    });
    navigate(SHOPPING_OFFER_ROUTE, { brandId: transaction.brand_id });
  }, [transaction]);

  return (
    <ScreenWrapperContainer style={{ backgroundColor: theme.colors.background }}>
      <Nabvar />
      <ScrollView contentContainerStyle={{ backgroundColor: theme.colors.background }}>
        <TopPadding />
        <HeaderContainer>
          <BrandLargeImage source={{ uri: transaction.brand_large_img_url }} resizeMode={FastImage.resizeMode.cover} />
          <BrandLogoWrapper>
            <FastImage
              style={{
                width: 55,
                height: 55,
              }}
              source={{ uri: transaction.brand_logo_img_url }}
            />
          </BrandLogoWrapper>
          <OfferName>{transaction.brand_name}</OfferName>
          <StatusComponent status={transaction.status} />
          <PayoutAmounts>
            <BoldLabel>{transaction.status === FinfareTransactionStatus.earned ? satsPayout : fiatCashback}</BoldLabel>
            <SecondaryAmount status={transaction.status} userRevenue={transaction.user_revenue_usd} />
          </PayoutAmounts>
          {transaction.status === FinfareTransactionStatus.pending && (
            <ButtonWrapper>
              <Button type={ButtonTypes.MAGIC_BLUE_BUTTON} label="Shop now!" onPress={shopNowHandler} />
            </ButtonWrapper>
          )}
        </HeaderContainer>
        <DetailsWrapper>
          <View>
            <SectionTitle
              prefixIcon={
                <Icon size={16} color={theme.colors.sectionTitleText} name={ICONS.RMX_INFORMATION_FILL} type={REMIX} />
              }
              customWrapperStyles={styles.sectionTitleWrapperStyle}
              label="Transaction details"
              customFont={typo.main.whyteBold}
              customFontSize={16}
              noPaddingLeft
            />
            <DetailsBody>
              <DetailsTable>
                <FlexRow>
                  <BoldLabel>Offer Type:</BoldLabel>
                  <PrimaryLabel>{FinfareOfferLocationDescriptionMap[transaction.offer_type]}</PrimaryLabel>
                </FlexRow>
                {transaction.card_number && (
                  <FlexRow>
                    <BoldLabel>Card Number:</BoldLabel>
                    <PrimaryLabel>{transaction.card_number}</PrimaryLabel>
                  </FlexRow>
                )}
                {transaction.transaction_date_time && (
                  <FlexRow>
                    <BoldLabel>Transaction date:</BoldLabel>
                    <PrimaryLabel>{formatDateTimeFull(transaction.transaction_date_time)}</PrimaryLabel>
                  </FlexRow>
                )}
                <FlexRow>
                  <BoldLabel>Transaction amount:</BoldLabel>
                  <PrimaryLabel>
                    {Number(transaction.transaction_amount) > 0
                      ? formatFiat(transaction.transaction_amount)
                      : 'Pending'}
                  </PrimaryLabel>
                </FlexRow>
              </DetailsTable>
            </DetailsBody>
          </View>
          {[FinfareTransactionStatus.earned, FinfareTransactionStatus.pending].includes(transaction.status) && (
            <View>
              <SectionTitle
                prefixIcon={
                  <Icon
                    size={16}
                    color={theme.colors.sectionTitleText}
                    name={ICONS.RMX_INFORMATION_FILL}
                    type={REMIX}
                  />
                }
                customWrapperStyles={styles.sectionTitleWrapperStyle}
                label="Payout Details"
                customFont={typo.main.whyteBold}
                customFontSize={16}
                noPaddingLeft
              />
              <DetailsBody>
                {transaction.status === FinfareTransactionStatus.pending && (
                  <PrimaryLabel>
                    *After confirmation, your cashback amount in USD will be converted to sats (Bitcoin) using the
                    market price of Bitcoin and deposited directly into your ZBD account.
                  </PrimaryLabel>
                )}
                {transaction.status === FinfareTransactionStatus.earned && (
                  <ViewDetails onPress={() => copyToClipboard({ txId: transaction.transaction_id })}>
                    <PrimaryLabel>{transaction.transaction_id}</PrimaryLabel>
                  </ViewDetails>
                )}
              </DetailsBody>
            </View>
          )}
        </DetailsWrapper>
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
