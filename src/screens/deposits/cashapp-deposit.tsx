/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import { Platform, ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { DepositInvoice } from '../../components/deposits/deposit-invoice';
import { CashAppGuide } from '../../components/deposits/cashapp-guide';
import { DepositSwitch } from '../../components/deposits/deposit-switch';
import { CancelFlow } from '../../components/deposits/deposit-cancel';
import { ValuesComp } from '../../components/deposits/deposit-success';

// Utils
import { useInvoiceSocket } from '../../hooks/useInvoiceSocket';
import { goBack, navigate } from '../../router/navigation-service';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { mSatsToRawCurrency } from '../../services/currency';

// Constants
import { ICONS } from '../../constants/icons';
import { PLATFORM_IOS } from '../../constants/platform';
import { colors, typo, spacing } from '../../theme';
import images from '../../theme/images';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { PAYMENT_RECEIVED_ROUTE } from '../../constants/routes';
import { CASHAPP_SUMMARY_WRAPPER_ID } from '../../constants/tests';

// Redux
import { selectTheme } from '../../selectors/theme';
import { selectWallet } from '../../selectors/wallet';
import { selectAccount } from '../../selectors/account';

// actions
import { createInvoice } from '../../actions/create-invoice';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Types
import { ChargeType } from '../../types/wallet/charge';

const MyCodePanel = styled.ScrollView`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

const IndicatorWrapper = styled.View`
  flex: 1;
`;

const SuccessCompWrapper = styled.View`
  padding: ${spacing.base * 3}px;
  align-items: center;
  width: 100%;
`;

type Props = {
  route: Record<string, any>;
};

export const CashAppDeposit = ({ route }: Props) => {
  const account = useSelector(selectAccount);
  const theme = useSelector(selectTheme);
  const wallet = useSelector(selectWallet);
  const [isLoading, setIsLoading] = useState(true);
  const [fiatValue, setFiatValue] = useState(0);
  const [invoiceData, setInvoiceData] = useState<ChargeType>();
  const [isPrimaryPanel, setIsPrimaryPanel] = useState<boolean>(true);
  const dispatch = useAppDispatch();
  useAndroidBackButton();
  const { params } = route;

  const custom = () =>
    navigate(PAYMENT_RECEIVED_ROUTE, {
      wrapperStyles: {
        backgroundColor: theme.colors.myzbdBackground,
      },
      renderTopGraphic: true,
      staticCheckImage: true,
      titleStyles: {
        color: theme.colors.textPrimary,
        fontFamily: typo.main.whyteSuper,
        fontSize: typo.size.large,
        textAlign: 'center',
      },
      buttonStyles: {
        marginBottom: spacing.base * 3,
      },
      buttonType: PRIMARY_BUTTON,
      BottomComponent: () => (
        <SuccessCompWrapper>
          <ValuesComp fiatValue={fiatValue} selectedValue={params?.selectedValue} />
        </SuccessCompWrapper>
      ),
      customTitle: 'TOP UP\nSUCCESSFUL',
    });

  useInvoiceSocket(wallet?.data, invoiceData?.invoiceRequest, custom);

  const init = async () => {
    const invoiceDataRes = await dispatch(
      createInvoice({
        noNavigation: true,
        amount: params.selectedValue || 0,
        walletId: account?.data?.userWalletId,
        description: 'Deposit via CashApp',
      })
    );
    invoiceDataRes && setInvoiceData(invoiceDataRes);
    const fiat: number = await mSatsToRawCurrency(params.selectedValue);
    setFiatValue(fiat);
    setIsLoading(false);
  };

  useEffect(() => {
    init();
  }, []);
  return (
    <ScreenWrapperContainer
      noBottom
      style={[
        {
          backgroundColor: theme.colors.personalSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title={''}
        logo={images.cashAppLogo}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        customIOSBackAction={goBack}
        RightComp={Platform.OS === PLATFORM_IOS ? CancelFlow : null}
      />
      <TopPadding />
      <MyCodePanel testID={CASHAPP_SUMMARY_WRAPPER_ID}>
        {fiatValue && invoiceData ? (
          <>
            <DepositSwitch
              leftButtonText="Open Cash App"
              rightButtonText="View QR Code"
              isPrimaryPanel={isPrimaryPanel}
              setIsPrimaryPanel={setIsPrimaryPanel}
            />
            {isPrimaryPanel ? (
              <CashAppGuide isLoading={isLoading} params={params} fiatValue={fiatValue} invoiceData={invoiceData} />
            ) : (
              <DepositInvoice params={params} fiatValue={fiatValue} invoiceData={invoiceData} />
            )}
          </>
        ) : (
          <IndicatorWrapper>
            <ActivityIndicator
              color={colors.magicBlue}
              size={22}
              style={{
                marginTop: spacing.base * 2,
              }}
            />
          </IndicatorWrapper>
        )}
      </MyCodePanel>
    </ScreenWrapperContainer>
  );
};
