/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { useTheme } from 'styled-components';
import LottieView from 'lottie-react-native';
import styled from 'styled-components/native';
import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, StyleProp, ViewStyle } from 'react-native';
import { useSelector } from 'react-redux';

// Selectors
import { selectAccount } from '../../selectors/account';
import { selectWalletStateConfig } from '../../selectors/wallet';
import { selectDisclosureDetails } from '../../selectors/compliance';

// Components
import LinearSlider from './linear-slider';
import { BoldLabel, PrimaryLabel, SliderBlockWrapper } from '../atoms/styled-atoms/styled';
import { StatementAccept } from '../atoms/statement-accept';

// Utils
import { alert } from '../../utils/alert';
import { formatMsatToSat, msatToSat } from '../../utils/amounts';
import { goBack, navigate } from '../../router/navigation-service';
import { truncate } from '../../utils/string';
import { toastError } from '../../utils/toast';

// Actions
import { payInvoice } from '../../actions/pay-invoice';
import { fetchBTCUSD } from '../../actions/fiat-price';
import { probeInvoice } from '../../actions/probe-invoice';
import { clearBottomSheet, setCustomClear } from '../../actions/in-app-bottom-sheet';
import { bitrefillPurchaseAnalytics } from '../../actions/mixpanel-specifics';
import { fetchDisclosures } from '../../actions/compliance';

// Constants & Theme
import { HOME_ROUTE } from '../../constants/routes';
import { colors, spacing, typo, vars } from '../../theme';
import { PAY_INVOICE_TIMEOUT } from '../../constants/pay-invoice';
import { APPLE_TYPE } from '../../constants/auth';
import { LIGHT_THEME } from '../../constants/themes';
import { DISCLOSURE_TYPES, RESTRICTED_FEATURES } from '../../constants/compliance';

// Assets
import checkmarkAnimation from '../../assets/animations/lottie/check-new.json';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { useScreen } from '../../hooks/useScreen';

// Types
import { PaymentType } from '../../types/wallet/invoice';

const checkmarkAnimationStyle: StyleProp<ViewStyle> = {
  width: '35%',
  height: '100%',
};

const handleSize = (length) => {
  if (length > 40) return typo.size.nano;
  if (length > 30) return typo.size.tiny;
  if (length > 24) return typo.size.middle;
  return typo.size.medium;
};

const Wrapper = styled.View`
  align-items: center;
  background-color: ${({ $theme }) => $theme.colors.bottomSheetBackgroundColor};
  padding-top: 15px;
`;

const MainContent = styled.View`
  flex: 1;
  width: 100%;
  align-items: center;
  padding-bottom: 20px;
  padding-top: 20px;
  justify-content: flex-start;
`;

const LoaderWrapper = styled.View`
  flex: 1;
  margin-bottom: 60;
  justify-content: center;
`;

const CheckmarkWrapper = styled.View`
  width: 370px;
  height: 160px;
  max-width: 100%;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin-bottom: ${spacing.base}px;
`;

const InnerContent = styled.View`
  align-items: flex-start;
  padding: ${spacing.base}px ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const InfoContainer = styled.View`
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 0 ${spacing.base * 3}px;
  margin-bottom: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ $theme }) => $theme.colors.background5};
`;

const InfoRow = styled.View`
  align-items: center;
  flex-direction: row;
  padding: ${({ $noTopPadding }) => ($noTopPadding ? 0 : spacing.base * 3)}px 0
    ${({ $noBottom }) => ($noBottom ? 0 : spacing.base * 3)}px;
`;

const InfoTitle = styled.Text`
  flex: 2;
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ $theme }) => $theme.colors.neutralText};
`;

const InfoValue = styled(PrimaryLabel)`
  flex: 4;
  flex-shrink: 1;
  flex-wrap: wrap;
`;

const InfoValueTiny = styled(InfoValue)`
  font-size: ${typo.size.tiny}px;
`;

const Description = styled.Text`
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
  font-family: ${typo.main.whyteRegular};
  font-size: ${({ $fontMedium }) => ($fontMedium ? typo.size.medium : typo.size.regular)}px;
  color: ${({ $theme, $primary }) => ($primary ? $theme.colors.textPrimary : $theme.colors.neutralText)};
`;

const HeaderTitle = styled(PrimaryLabel)`
  text-align: center;
  font-size: ${typo.size.large}px;
`;

const SliderWrapper = styled.View<{ $screenWidth: number }>`
  height: 100px;
  margin-top: -${spacing.base * 2}px;
  align-items: center;
  justify-content: center;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
`;

const EmailSuccessLabel = styled.Text`
  color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.magicBlue : colors.lime)};
  font-size: ${({ $length }) => handleSize($length)}px;
  font-family: ${typo.main.whyteSuper};
`;

const SuccessContainer = styled.View`
  width: 100%;
  justify-content: center;
  margin: ${spacing.base}px;
  padding: 0 ${spacing.base * 3}px ${spacing.base * 4}px;
`;

const ButtonContainer = styled.Text`
  margin-bottom: ${({ bottom }) => bottom + spacing.base * 3}px;
`;

const CheckboxSpaceWrapper = styled.View`
  margin-top: 24px;
  min-height: 24px;
  min-width: 100%;
`;

const animColorFilters = [
  {
    keypath: 'Rectangle Path 1',
    color: 'transparent',
  },
  {
    keypath: 'Rectangle 1 2',
    color: 'transparent',
  },
];

type Props = {
  invoiceParam: Record<string, any>;
  oauthType: string;
};

export const ConfirmGiftPurchase = ({ invoiceParam, oauthType }: Props) => {
  const { screenWidth } = useScreen();
  let processTimeout;
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const account = useSelector(selectAccount);
  const [decodedState, setDecodedState] = useState<{
    isDecoded: Record<string, any>;
    invoiceDetails: Record<string, any>;
    isLoadingProbe: boolean;
    isLoading: boolean;
  }>({
    isDecoded: {},
    invoiceDetails: {},
    isLoadingProbe: false,
    isLoading: false,
  });
  const insets = useSafeAreaInsets();
  const [isPaid, setIsPaid] = useState(false);
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [isAttemptingPayment, setIsAttemptingPayment] = useState(false);
  const complianceConfig = useSelector(selectWalletStateConfig);
  const { id: disclosureId, checkboxText: disclosureCheckboxText } = useSelector((state) =>
    selectDisclosureDetails(state, { id: DISCLOSURE_TYPES.BENEFICIAL_ACCOUNT_OWNER })
  );

  useEffect(() => {
    dispatch(fetchDisclosures());
  }, []);

  const [sliderProps, setSliderProps] = useState<{
    width?: number;
  }>({});

  const handleClose: (...args: Array<any>) => any = () => {
    dispatch(clearBottomSheet());
  };

  const processPaymentTimeout: (...args: Array<any>) => any = () => {
    alert({
      title: 'Processing',
      description: 'Your transaction is still processing. Please come back and check later.',
    });
    navigate(HOME_ROUTE);
  };

  const startProcessTimeout: (...args: Array<any>) => any = () => {
    if (!processTimeout) {
      processTimeout = setTimeout(processPaymentTimeout, PAY_INVOICE_TIMEOUT);
    }
  };

  const endProcessTimeout: (...args: Array<any>) => any = () => {
    if (processTimeout) {
      clearTimeout(processTimeout);
      processTimeout = null;
    }
  };

  const makePayment: (...args: Array<any>) => any = async () => {
    if (isPaid) {
      return false;
    }

    if (complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] && !disclosureId) {
      toastError('Please try again.');
      goBack();
      return;
    }

    startProcessTimeout();
    dispatch(setCustomClear(null));

    try {
      setIsAttemptingPayment(true);
      const result = await dispatch(
        payInvoice({
          invoice: invoiceParam.invoice,
          type: PaymentType.GiftCard,
          ...(complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] &&
            disclosureId && { disclosureIds: [disclosureId] }),
        })
      );

      if (result) {
        endProcessTimeout();
        setIsPaid(true);
        setIsAttemptingPayment(false);
        dispatch(
          bitrefillPurchaseAnalytics({
            transactionId: result.id,
            invoiceId: result.invoiceId,
            purchaseAmount: msatToSat(result.amount),
          })
        );
      }
    } catch (error) {
      setIsAttemptingPayment(false);
      endProcessTimeout();
      alert({
        title: 'Cannot Pay',
        description: `Error: ${JSON.stringify(error.message)}`,
      });
    }
  };

  const renderContents: (...args: Array<any>) => any = () => {
    const {
      data: { email },
    } = account;
    const { invoiceDetails, isDecoded, isLoading } = decodedState;

    return (
      <InnerContent>
        <MainContent>
          {isLoading ? (
            <LoaderWrapper>
              <ActivityIndicator size={65} color={theme.colors.paymentDetailsLoader} />
            </LoaderWrapper>
          ) : (
            <>
              {!(oauthType === APPLE_TYPE) && (
                <InfoContainer $theme={theme}>
                  <InfoRow>
                    <InfoTitle $theme={theme}>Email</InfoTitle>
                    <InfoValue $theme={theme}>{truncate(email, 24)}</InfoValue>
                  </InfoRow>
                </InfoContainer>
              )}
              {isDecoded && (
                <>
                  <InfoContainer $theme={theme}>
                    <InfoRow>
                      <InfoTitle $theme={theme}>Amount*</InfoTitle>
                      <InfoValue $theme={theme}>{`${formatMsatToSat(invoiceDetails.amount)} sats`}</InfoValue>
                    </InfoRow>
                    <InfoRow $noTopPadding>
                      <InfoValueTiny $theme={theme}>*1% fee added to this transaction by ZBD. </InfoValueTiny>
                    </InfoRow>
                  </InfoContainer>
                </>
              )}
              <CheckboxSpaceWrapper>
                {complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] && disclosureCheckboxText && (
                  <StatementAccept onChange={setToggleCheckBox}>
                    <PrimaryLabel>{disclosureCheckboxText}</PrimaryLabel>
                  </StatementAccept>
                )}
              </CheckboxSpaceWrapper>
            </>
          )}
          <SliderWrapper
            $screenWidth={screenWidth}
            onLayout={(event) => {
              const { width: layoutWidth } = event.nativeEvent.layout;
              setSliderProps({
                width: layoutWidth,
              });
            }}
          >
            <SliderBlockWrapper
              $disabled={complianceConfig[RESTRICTED_FEATURES.BENEFICIARY_CHECKBOX] && !toggleCheckBox}
            >
              <LinearSlider
                loading={isAttemptingPayment}
                action={makePayment}
                initialLabel="Drag to Confirm Purchase"
                width={sliderProps.width as number}
              />
            </SliderBlockWrapper>
          </SliderWrapper>
        </MainContent>
      </InnerContent>
    );
  };

  const renderSuccessRoute = () => {
    const {
      data: { email },
    } = account;
    return (
      <>
        <SuccessContainer>
          <CheckmarkWrapper>
            <LottieView
              autoPlay
              speed={1}
              loop={false}
              source={checkmarkAnimation}
              colorFilters={animColorFilters}
              style={checkmarkAnimationStyle}
            />
          </CheckmarkWrapper>
          <Description $theme={theme} $primary $fontMedium>
            An email will be sent to
          </Description>
          <InfoContainer $theme={theme}>
            <EmailSuccessLabel $length={email.length}>{email.toUpperCase()}</EmailSuccessLabel>
          </InfoContainer>
          <Description $theme={theme} $primary $fontMedium>
            with your purchase details.
          </Description>
        </SuccessContainer>
        <ButtonContainer bottom={insets.bottom} onPress={handleClose}>
          <BoldLabel $theme={theme}>Close</BoldLabel>
        </ButtonContainer>
      </>
    );
  };

  useEffect(() => {
    dispatch(probeInvoice(invoiceParam.probeInvoice));
    setDecodedState(invoiceParam.decodedState);
    dispatch(fetchBTCUSD());
    return () => endProcessTimeout();
  }, []);

  useEffect(() => {
    if (!decodedState.invoiceDetails?.lnRequest) return;
    if (!invoiceParam.invoice) return;

    if (decodedState.invoiceDetails.lnRequest !== invoiceParam.invoice) {
      setIsPaid(false);
    }
  }, [decodedState, invoiceParam]);

  return (
    <Wrapper $theme={theme}>
      <HeaderTitle $theme={theme}>{isPaid ? 'Payment sent!' : 'Confirm your purchase'}</HeaderTitle>
      {isPaid ? renderSuccessRoute() : renderContents()}
    </Wrapper>
  );
};
