/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import { Platform, ActivityIndicator, ScrollView } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { DepositInvoice } from '../../components/deposits/deposit-invoice';
import { BinanceGuide } from '../../components/deposits/binance-guide';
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

// Redux
import { selectTheme } from '../../selectors/theme';
import { selectWallet } from '../../selectors/wallet';
import { selectAccount } from '../../selectors/account';
import { createInvoice } from '../../actions/create-invoice';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Types
import { ChargeType } from '../../types/wallet/charge';

const MyCodePanel = styled(ScreenWrapperContainer)`
  flex-direction: column;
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

export const BinanceDeposit = ({ route }: Props) => {
  const account = useSelector(selectAccount);
  const theme = useSelector(selectTheme);
  const [fiatValue, setFiatValue] = useState(0);
  const [invoiceData, setInvoiceData] = useState<ChargeType>();
  const [isPrimaryPanel, setIsPrimaryPanel] = useState<boolean>(true);
  const wallet = useSelector(selectWallet);
  const dispatch = useAppDispatch();
  useAndroidBackButton();
  const { params } = route;

  const init = async () => {
    const invoiceDataRes = await dispatch(
      createInvoice({
        noNavigation: true,
        amount: params.selectedValue || 0,
        walletId: account?.data?.userWalletId,
        description: 'Deposit via Binance',
      })
    );
    invoiceDataRes && setInvoiceData(invoiceDataRes);
    const fiat: number = await mSatsToRawCurrency(params.selectedValue);
    setFiatValue(fiat);
  };

  useEffect(() => {
    init();
  }, []);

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
        logo={images.binance}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        customIOSBackAction={goBack}
        RightComp={Platform.OS === PLATFORM_IOS ? CancelFlow : null}
      />
      <TopPadding />
      <MyCodePanel>
        {fiatValue && invoiceData ? (
          <ScrollView>
            <DepositSwitch isPrimaryPanel={isPrimaryPanel} setIsPrimaryPanel={setIsPrimaryPanel} />
            {isPrimaryPanel ? (
              <BinanceGuide invoiceData={invoiceData} />
            ) : (
              <DepositInvoice invoiceData={invoiceData} params={params} fiatValue={fiatValue} />
            )}
          </ScrollView>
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
