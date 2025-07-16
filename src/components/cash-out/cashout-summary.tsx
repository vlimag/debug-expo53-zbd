/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import styled from 'styled-components/native';
import React, { useRef, useState, forwardRef, useImperativeHandle, useEffect } from 'react';
import { useSelector } from 'react-redux';

// Components
import { PopupText } from '../PopupText';
import LinearSlider from './linear-slider';
import { TableRow, TableWrapper } from '../table';
import { PrimaryLabel, SliderBlockWrapper } from '../atoms/styled-atoms/styled';
import { StatementAccept } from '../atoms/statement-accept';

// Utils
import { isIphoneX } from '../../utils/iphone-x';
import { formatMsatToSat, formatFiatValueToCurrency } from '../../utils/amounts';
import { toastError, toastSuccess } from '../../utils/toast';
import { goBack, navigate } from '../../router/navigation-service';
import { handlePartnerLogo } from '../../utils/cash-out';
import { authorizeAction } from '../../utils/biometric';

// Services
import { doLnurlPay } from '../../services/lnurl';
import { convertRandomSatsToFiat } from '../../services/currency';

// Actions
import { payInvoice } from '../../actions/pay-invoice';
import { fetchTransactions } from '../../actions/fetch-transactions';
import { fetchDisclosures } from '../../actions/compliance';

// Contexts
import { usePromptContext } from '../../contexts/prompts';

// Selectors
import { selectTheme } from '../../selectors/theme';
import { selectWallet, selectWalletStateConfig } from '../../selectors/wallet';
import { selectAccount } from '../../selectors/account';
import { selectCurrencyCode } from '../../selectors/currency';
import { selectDisclosureDetails } from '../../selectors/compliance';

// Constants & Theme
import { HOME_ROUTE } from '../../constants/routes';
import { spacing, typo } from '../../theme';
import { RESIZE_COVER } from '../../constants/image';
import { CashoutType } from '../../constants/cash-out';
import { DISCLOSURE_TYPES, RESTRICTED_FEATURES } from '../../constants/compliance';

// Types
import { PromptType } from '../../types/prompts';
import { PaymentType } from '../../types/wallet/invoice';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';

const OutterWrapper = styled.View`
  flex: 1;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.background};
`;

const Wrapper = styled.ScrollView`
  flex: 1;
  width: 100%;
  padding: 0 ${spacing.base * 3}px ${isIphoneX ? 20 : 20}px;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  background-color: ${({ theme }) => theme.colors.background};
`;

const HeaderWrapper = styled.View`
  align-items: center;
  margin: ${spacing.base * 4}px 0 ${spacing.base * 2}px;
`;

const InnerContainer = styled.View`
  width: 100%;
  align-items: center;
`;

const HeaderTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
`;

const HeaderDescription = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.small}px;
`;

const Description = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.medium2}px;
  margin-bottom: ${spacing.base * 3}px;
`;

const Image = styled.Image`
  width: 120px;
  height: 120px;
  border-radius: ${({ $borderRadius }) => $borderRadius}px;
  margin: ${spacing.base}px 0 ${spacing.base * 3}px;
`;

const SliderWrapper = styled.View`
  width: 100%;
  height: 100px;
  align-items: center;
  justify-content: center;
  padding-top: ${spacing.base}px;
`;

const OutterSliderWrapper = styled.View`
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: ${spacing.base}px ${spacing.base * 3}px ${isIphoneX ? 20 : 20}px;
`;

const CheckboxSpaceWrapper = styled.View`
  margin-top: 12px;
  min-height: 56px;
  width: 100%;
`;

type CashOutSummaryProps = {
  partner: {
    lnAddress: string;
    name: string;
    customOfferId?: string;
    isCustom?: boolean;
  };
  selectedValue: string;
  invoice?: string;
};

export const CashOutSummary = forwardRef(({ selectedValue, partner, invoice }: CashOutSummaryProps, ref) => {
  const dispatch = useAppDispatch();
  const [sliderProps, setSliderProps] = useState<{
    width?: number;
  }>({});
  const [sliderLoading, setSliderLoading] = useState(false);
  const theme = useSelector(selectTheme);
  const wallet = useSelector(selectWallet);
  const account = useSelector(selectAccount);
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const { updateCustomOffer } = useLaunchDataAuth();
  const currencyCode = useSelector(selectCurrencyCode);
  const { id: disclosureId, checkboxText: disclosureCheckboxText } = useSelector((state) =>
    selectDisclosureDetails(state, { id: DISCLOSURE_TYPES.BENEFICIAL_ACCOUNT_OWNER })
  );
  const complianceConfig = useSelector(selectWalletStateConfig);

  const sliderRef = useRef<{
    resetSlider: () => void;
  }>();

  useEffect(() => {
    dispatch(fetchDisclosures());
  }, []);

  useImperativeHandle(ref, () => ({
    triggerActionHandler: makePayment,
  }));

  const { setPromptWithDelay } = usePromptContext();

  const makePayment = async () => {
    setSliderLoading(true);
    const {
      data: { id },
    } = account;

    if (!invoice) {
      // in this case we already ask for authorization inside action
      const { success } = await authorizeAction(id, 'Authorize Withdraw');
      if (!success) {
        toastError('Please try again.');
        goBack();
        return;
      }
    }

    if (complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] && !disclosureId) {
      toastError('Please try again.');
      goBack();
      return;
    }

    const handleCashOutRes = async () => {
      if (invoice)
        return dispatch(
          payInvoice({
            amount: selectedValue,
            invoice,
            type: PaymentType.CashOut,
            cashoutOption: partner?.name as CashoutType,
            ...(complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] &&
              disclosureId && { disclosureIds: [disclosureId] }),
          })
        );

      return await doLnurlPay({
        amount: Math.round(parseInt(selectedValue) / 1000) * 1000,
        description: `Withdraw to ${partner?.lnAddress || 'lightning address'}`,
        params: {
          address: partner?.lnAddress,
        },
        type: PaymentType.CashOut,
        cashoutOption: partner?.name as CashoutType,
        ...(complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] &&
          disclosureId && { disclosureIds: [disclosureId] }),
      });
    };

    const handleSetRequest = () => {
      if (partner) return handleCashOutRes();
      return Promise.resolve(false);
    };

    try {
      const res = await handleSetRequest();
      if (res) {
        const transferType = partner ? 'Withdraw' : 'Request';
        if (partner?.customOfferId) updateCustomOffer({ id: partner.customOfferId });
        toastSuccess(`${transferType} succeeded`);
        dispatch(fetchTransactions(1));
        if (partner) {
          navigate(HOME_ROUTE);
          setPromptWithDelay(PromptType.Rate);
        }
      }
    } catch (err) {
      if (partner) goBack();
    }
    setSliderLoading(false);
    sliderRef.current?.resetSlider();
  };

  const handleCopy: () => {
    title?: string;
    description?: string;
    bottomDesc?: string;
  } = () => {
    if (partner)
      return {
        title: 'Send Bitcoin',
        description: 'Review your withdrawal details',
        bottomDesc: partner?.lnAddress || partner?.name || '',
      };
    return {};
  };

  const handleFirstRow = () => {
    if (partner) return <TableRow title="Withdraw" desc={`${formatMsatToSat(parseInt(selectedValue))} sats`} />;
  };

  const handleSrc = () => {
    if (partner) return handlePartnerLogo(partner);
    return '';
  };

  return (
    <OutterWrapper>
      <Wrapper>
        <InnerContainer>
          <HeaderWrapper>
            <HeaderTitle>{handleCopy()?.title}</HeaderTitle>
            <HeaderDescription>{handleCopy()?.description}</HeaderDescription>
          </HeaderWrapper>
          {handleSrc() && <Image $borderRadius={0} source={handleSrc()} resizeMode={RESIZE_COVER} />}
          {partner && <Description>{handleCopy()?.bottomDesc}</Description>}
          <TableWrapper>
            <>
              {partner && handleFirstRow()}
              <TableRow
                renderQuestionMark={() => (
                  <PopupText
                    theme={theme}
                    text={'Includes Lightning Network\nrouting fee and ZBD\nservice fee.'}
                    iconStyles={{ marginLeft: 4 }}
                  />
                )}
                title="Est. Fees"
                desc={`${parseInt(formatMsatToSat(parseInt(String(parseInt(selectedValue) * 0.01)))) || 1} sats`}
              />
              <TableRow
                secBg
                bottomDesc={`${formatFiatValueToCurrency(
                  convertRandomSatsToFiat(
                    parseInt(selectedValue) * 1.01,
                    wallet.data?.preferredCurrencyBalance,
                    wallet?.data?.balance
                  ),
                  currencyCode
                )} ${currencyCode}`}
                title="Est. Total Cost"
                desc={`${formatMsatToSat(parseInt(selectedValue) * 1.01)} sats`}
              />
            </>
          </TableWrapper>
        </InnerContainer>
      </Wrapper>
      <OutterSliderWrapper>
        <CheckboxSpaceWrapper>
          {complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] && disclosureCheckboxText && (
            <StatementAccept onChange={setToggleCheckBox}>
              <PrimaryLabel>{disclosureCheckboxText}</PrimaryLabel>
            </StatementAccept>
          )}
        </CheckboxSpaceWrapper>
        <SliderWrapper
          onLayout={({
            nativeEvent: {
              layout: { width: layoutWidth },
            },
          }) => {
            setSliderProps({
              width: layoutWidth,
            });
          }}
        >
          <SliderBlockWrapper $disabled={complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] && !toggleCheckBox}>
            <LinearSlider
              ref={sliderRef}
              loading={sliderLoading}
              action={makePayment}
              initialLabel="Drag to Confirm"
              width={sliderProps.width}
            />
          </SliderBlockWrapper>
        </SliderWrapper>
      </OutterSliderWrapper>
    </OutterWrapper>
  );
});
