/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// @flow

import React, { useEffect } from 'react';
import uniqBy from 'lodash.uniqby';
import { RefreshControl } from 'react-native';
import styled, { useTheme } from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';

// Actions
import { fetchVoucherTxs } from '../actions/fetch-voucher-transactions';
import { fetchVouchers } from '../actions/fetch-vouchers';

// Components
import { TransactionListItemContainer } from '../containers/transaction-list-item';
import { BottomActions } from '../components/bottom-actions';
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Constants
import { VOUCHERS_SCREEN_WRAPPER_ID } from '../constants/tests';
import { VOUCHERS_REDEEM_ROUTE, VOUCHER_DETAILS_ROUTE } from '../constants/routes';
import { ICONS, REMIX } from '../constants/icons';
import { colors, spacing, vars, typo } from '../theme';
import { LIGHT_THEME } from '../constants/themes';

// Assets
import voucher from '../assets/images/voucher.png';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Utils
import { goBack } from '../router/navigation-service';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

const PAGE_TITLE = 'Vouchers';

const Content = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.vouchersBackground};
`;

const ContentContainer = styled.ScrollView`
  background-color: ${({ theme }) => theme.colors.vouchersBackground};
  padding-bottom: 60px;
`;

const EmptyItemsWrapper = styled.View`
  padding: ${3 * spacing.base}px;
  background-color: ${({ theme }) => theme.colors.vouchersEmptyBackground};
`;

const EmptyItemsText = styled.Text`
  letter-spacing: ${typo.letterSpacing.looser}px;
  color: ${({ theme }) => theme.colors.vouchersEmptyText};
`;

const TabTitle = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
  font-size: 16px;
  padding: ${spacing.base}px ${spacing.base}px ${spacing.base}px ${3 * spacing.base}px;
`;

const Divider = styled.View`
  height: 1px;
  border-bottom-width: ${vars.borderWidth}px;
  border-bottom-color: ${({ theme }) =>
    theme.type === LIGHT_THEME ? theme.colors.border : theme.colors.neutralBorder};
`;

const Header = styled.View`
  display: flex;
  align-items: center;
  flex-direction: row;
  padding: 20px 20px 5px 20px;
`;

const HeaderText = styled.Text`
  font-size: 27px;
  margin: 0px 0px 10px 10px;
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
`;

const Description = styled.Text`
  font-size: 14px;
  font-family: ${typo.main.whyteRegular};
  padding: 0px 60px 0px 20px;
  margin-bottom: 15px;
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const Voucher = styled(FastImage)`
  width: 34px;
  height: 26px;
  top: -3px;
`;

type Props = {
  navigation: Record<string, any>;
};

export const VouchersScreen = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  useAndroidBackButton();
  const { voucherTxs, created, isFetching } = useSelector((s: any) => s.voucher);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => await Promise.all([dispatch(fetchVouchers()), dispatch(fetchVoucherTxs())]);
  const goToCreate = () => navigation.navigateDeprecated(VOUCHERS_CREATE_ROUTE);
  const goToRedeem = () => navigation.navigateDeprecated(VOUCHERS_REDEEM_ROUTE);

  const goToVoucherDetails = (voucher: string, transaction: string) => {
    navigation.navigateDeprecated(VOUCHER_DETAILS_ROUTE, { voucher, transaction });
  };

  const renderCreatedVouchers: Function = () => {
    let renderable;

    if (!created || created.length === 0) {
      renderable = (
        <EmptyItemsWrapper>
          <EmptyItemsText>You have not created any Vouchers.</EmptyItemsText>
        </EmptyItemsWrapper>
      );
    } else {
      const uniqCreatedVouchers = uniqBy(created, 'id');

      const listItemElements = uniqCreatedVouchers.map((voucher) => {
        const voucherTransaction = voucherTxs.find(
          (transaction: any) => transaction.id === voucher.createTransactionId
        );

        return (
          <TransactionListItemContainer
            key={voucher.id}
            onPress={() => goToVoucherDetails(voucher, voucherTransaction)}
            {...voucherTransaction}
          />
        );
      });
      renderable = [<Divider key="divider" />, ...listItemElements];
    }

    return (
      <ContentContainer
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            colors={[colors.white]}
            refreshing={isFetching}
            onRefresh={fetchAllData}
            tintColor={theme.colors.loaderBrand}
            progressBackgroundColor={theme.colors.loaderBrand}
          />
        }
      >
        {renderable}
      </ContentContainer>
    );
  };

  return (
    <ScreenWrapperContainer testID={VOUCHERS_SCREEN_WRAPPER_ID} bgColor={theme.colors.vouchersBackground}>
      <NavBarContainer
        title={PAGE_TITLE}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <Header>
        <Voucher source={voucher} />
        <HeaderText $theme={theme}>ZBD Vouchers</HeaderText>
      </Header>
      <Description $theme={theme}>Redeem your ZBD voucher for some sats!</Description>
      <BottomActions
        isFixed
        isVertical={false}
        buttonOneLabel="Redeem"
        buttonOneType={ButtonTypes.MAGIC_BLUE_BUTTON}
        buttonOneIcon={ICONS.RMX_CHECKBOX_LINE}
        buttonOneOnPress={goToRedeem}
        buttonOneIconType={REMIX}
      />
      <Content>
        <TabTitle $theme={theme}>Latest Vouchers</TabTitle>
        {renderCreatedVouchers()}
      </Content>
    </ScreenWrapperContainer>
  );
};
