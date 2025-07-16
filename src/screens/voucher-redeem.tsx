/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { ScrollView, View, TextInput, StyleSheet } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from 'styled-components/native';

// Compoents
import { BottomActions } from '../components/bottom-actions';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { vars, spacing, typo } from '../theme';
import { goBack, navigate } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Constants
import { REDEEM_VOUCHERS_SCREEN_WRAPPER_ID } from '../constants/tests';
import { ICONS, REMIX } from '../constants/icons';
import { RESTRICTED_FEATURES } from '../constants/compliance';
import { WALLET_ROUTE } from '../constants/routes';

// Actions
import { redeemVoucher } from '../actions/redeem-voucher';

// Selectors
import { selectWallet, selectWalletStateConfig } from '../selectors/wallet';
import { selectVoucher } from '../selectors/voucher';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const PAGE_TITLE = 'Redeem';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  inputWrapper: {
    borderBottomWidth: vars.borderWidth,
  },
  codeInput: {
    fontSize: 36,
    fontFamily: typo.main.semiBold,
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
});

type Props = {
  route: Record<string, any>;
};

export const RedeemVoucherScreen = ({ route }: Props) => {
  useAndroidBackButton();
  const theme = useTheme();
  const wallet = useSelector(selectWallet);
  const voucher = useSelector(selectVoucher);
  const dispatch = useAppDispatch();
  const [code, setCode] = useState<string>('');
  const complianceConfig = useSelector(selectWalletStateConfig);

  useEffect(() => {
    const initCodeFromParams = () => {
      const data = route.params?.data;

      if (data?.voucher) {
        const trimmedVoucher = data.voucher.trim();
        setCode(trimmedVoucher);
      }
    };

    initCodeFromParams();
  });

  if (!complianceConfig[RESTRICTED_FEATURES.CREATE_REDEEM_VOUCHERS]) {
    navigate(WALLET_ROUTE);
  }

  const handleCodeChange = useCallback((value: string) => {
    setCode(value);
  }, []);

  const redeemVoucherCallback = useCallback(async () => {
    await dispatch(
      redeemVoucher({
        code: code.toUpperCase(),
        walletId: wallet.data.id,
      })
    );
  }, [code, wallet.data.id, redeemVoucher]);

  return (
    <ScreenWrapperContainer
      testID={REDEEM_VOUCHERS_SCREEN_WRAPPER_ID}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.voucherRedeemBackground,
        },
      ]}
    >
      <NavBarContainer
        title={PAGE_TITLE}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.voucherRedeemBackground,
          },
        ]}
      >
        <TopPadding />
        <SectionTitle label="Voucher Code" />
        <View
          style={[
            styles.inputWrapper,
            {
              borderBottomColor: theme.colors.textInputBorder,
              backgroundColor: theme.colors.textInputBackground,
            },
          ]}
        >
          <TextInput
            value={code}
            placeholder="XB77D3AB"
            autoCapitalize="characters"
            onChangeText={(val) => handleCodeChange(val)}
            placeholderTextColor={theme.colors.textInputPlaceholder}
            style={[
              styles.codeInput,
              {
                color: theme.colors.textInputText,
              },
            ]}
          />
        </View>
      </ScrollView>
      <BottomActions
        isFixed
        isVertical
        buttonOneLabel="Redeem Voucher"
        buttonOneType={ButtonTypes.MAGIC_BLUE_BUTTON}
        buttonOneIcon={ICONS.RMX_CHECKBOX_LINE}
        buttonOneIconType={REMIX}
        buttonOneIsLoading={voucher.isFetching}
        buttonOneOnPress={redeemVoucherCallback}
      />
    </ScreenWrapperContainer>
  );
};
