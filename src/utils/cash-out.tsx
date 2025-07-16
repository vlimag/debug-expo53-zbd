import BigNumber from 'bignumber.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import React from 'react';

// Components
import { ConfirmGiftPurchase } from '../components/cash-out/confirm-purchase';
import { DefaultHandler } from '../components/in-app-bottom-sheet/default-handle';

// Constants
import { FIRST_CASH_OUT_STORAGE_KEY, HUBDB_PARTNER_LOGO, HUBDB_PROVIDER_LOGO } from '../constants/cash-out';
import { CASH_OUT_RADIAL_ROUTE, PREVIEW_CASHOUT_ROUTE } from '../constants/routes';
import { EventProviders } from '../constants/analytics';
import images from '../theme/images';

// Utils
import { navigate } from '../router/navigation-service';
import { readFromClipboard } from './clipboard';
import { decodeInvoice } from './invoices';
import { toastError } from './toast';
import { startsWithHttpOrHttps } from './string';

// Types
import { PaymentType } from '../types/wallet/invoice';

// Analytics
import { trackAppFirstCashOut } from '../analytics/mixpanel/events';

type CallbacksProps = {
  insufficientFunds?: (...args: Array<any>) => any;
  onClose?: (...args: Array<any>) => any;
};

export const decodePayment: (...args: Array<any>) => any = async (
  invoiceParam: string,
  wallet: Record<string, any>,
  callbacks: CallbacksProps
) => {
  const { data: walletData } = wallet;
  const invoiceDetails = decodeInvoice(invoiceParam);

  if (!invoiceDetails || invoiceDetails === null) {
    toastError('Could not decode payment details from provider. Try again.');
    return;
  }

  // Utility
  let decodedState;

  const setDecodedStateAux = () => {
    decodedState = {
      invoiceDetails,
      isLoading: false,
      isDecoded: true,
    };
  };

  // If invoice is already expired, Alert User and return
  const now = moment();
  const invoiceExpire = moment(invoiceDetails?.lnExpiresAt);
  const isInvoiceExpired = now.isAfter(invoiceExpire);

  if (isInvoiceExpired) {
    setDecodedStateAux();
    // Alert User of Invoice Expired
    toastError('Invoice Expired - Cannot pay an expired invoice. Please try a new invoice.');
    return;
  }

  const bnInvoiceAmount = new BigNumber(invoiceDetails?.amount);

  // If it's a 0 sat invoice
  if (bnInvoiceAmount.isLessThanOrEqualTo(0)) {
    // Alert User of not allowed
    toastError(
      'Request for 0 Sats - This payment request cannot be processed as it does not have a defined amount. Try again with another request with an amount.'
    );
    return;
  }

  // If insufficient funds
  const bnWalletBalance = new BigNumber(walletData.balance);
  const notEnoughFunds = bnInvoiceAmount.isGreaterThan(bnWalletBalance);

  if (!isInvoiceExpired && notEnoughFunds) {
    setDecodedStateAux();
    // Alert User of not enough balance
    toastError(`Insufficient funds. Please top up your wallet or lower your purchase amount.`);
    callbacks?.insufficientFunds?.();
    return;
  }

  if (!isInvoiceExpired && !notEnoughFunds) {
    setDecodedStateAux();
    return {
      decodedState,
      invoice: invoiceParam,
      probeInvoice: {
        invoice: invoiceParam,
        amount: invoiceDetails?.amount,
        destination: invoiceDetails?.destination,
      },
    };
  }
};

type Props = {
  messageData: string;
  loadBottomSheetComponent: (...args: Array<any>) => any;
  callbacks: CallbacksProps;
  wallet: Record<string, any>;
  oauthType: string;
};

export const handleInvoice: (...args: Array<any>) => any = async ({
  messageData,
  loadBottomSheetComponent,
  wallet,
  oauthType,
  callbacks,
}: Props) => {
  if (!messageData || !messageData.includes('paymentUri')) return;
  const { paymentUri: invoice } = JSON.parse(messageData);
  const decoded = await decodePayment(invoice?.split(':')?.[1], wallet, callbacks);

  if (invoice && decoded) {
    loadBottomSheetComponent({
      draggableContent: false,
      component: () => <ConfirmGiftPurchase oauthType={oauthType} invoiceParam={decoded} />,
      customTopHandler: () => <DefaultHandler />,
      customClear: () => callbacks?.onClose?.(),
      customHeight: 520,
    });
  }
};

export const handlePartnerLogo = (partner: Record<string, any>) => {
  if (partner?.logo) {
    if (startsWithHttpOrHttps(partner.logo))
      return {
        uri: partner.logo,
      };
    return partner.logo;
  }

  if (partner?.image)
    return {
      uri: partner.image,
    };
  if (partner?.values?.[HUBDB_PARTNER_LOGO]?.image) return partner?.values?.[HUBDB_PARTNER_LOGO]?.image;
  if (partner?.values?.[HUBDB_PARTNER_LOGO]?.url)
    return {
      uri: partner.values[HUBDB_PARTNER_LOGO].url,
    };
  if (partner?.values?.[HUBDB_PROVIDER_LOGO]?.url)
    return {
      uri: partner.values[HUBDB_PROVIDER_LOGO].url,
    };
  if (partner?.providerData?.values?.[HUBDB_PROVIDER_LOGO]?.url)
    return {
      uri: partner?.providerData?.values[HUBDB_PROVIDER_LOGO].url,
    };
  return images.generalLNAddressLogo;
};

type PasteInvoiceProps = {
  wallet: Record<string, any>;
};

export const handlePasteInvoice = async ({
  wallet,
  partnerData,
}: {
  wallet: PasteInvoiceProps;
  partnerData: {
    name: string;
    image: string;
    customOfferId?: string;
  };
}) => {
  try {
    const invoice = await readFromClipboard();
    const decoded = await decodePayment(invoice, wallet);
    const partner = {
      logo: partnerData.image || images.cashAppLogo,
      name: partnerData.name || 'Cash App',
      customOfferId: partnerData.customOfferId,
    };
    if (
      decoded?.decodedState &&
      (!decoded?.decodedState?.invoiceDetails?.amount || decoded?.decodedState?.invoiceDetails?.amount === 'null')
    )
      return navigate(CASH_OUT_RADIAL_ROUTE, {
        partner,
        invoice,
      });
    if (decoded?.decodedState?.invoiceDetails?.amount)
      return navigate(PREVIEW_CASHOUT_ROUTE, {
        partner,
        selectedValue: decoded?.decodedState?.invoiceDetails?.amount,
        invoice,
      });
  } catch (err) {
    toastError('Invalid Invoice. Please try again.');
  }
};

export const setHasCashedOut: () => Promise<void> = async () =>
  await AsyncStorage.setItem(FIRST_CASH_OUT_STORAGE_KEY, 'true');

export const getHasCashedOut: () => Promise<string | null> = async () =>
  await AsyncStorage.getItem(FIRST_CASH_OUT_STORAGE_KEY);

export const handleFirstCashOutEvent = async ({ type }: { type: PaymentType }) => {
  if (!(await getHasCashedOut())) {
    trackAppFirstCashOut({
      type: (type || 'not specified') as PaymentType,
      analyticsTargets: [EventProviders.AppsFlyer],
    });
    setHasCashedOut();
  }
};

export const storeCashTag = async ({ tag }: { tag: string }) => {
  try {
    await AsyncStorage.setItem('cashTag', tag);
  } catch (e) {
    console.error('Error storing cash tag:', e);
  }
};

export const getCashTag = async () => {
  try {
    const cashTag = await AsyncStorage.getItem('cashTag');
    return cashTag;
  } catch (e) {
    console.error('Error retrieving cash tag:', e);
    return null;
  }
};
