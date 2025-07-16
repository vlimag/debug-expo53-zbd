import BigNumber from 'bignumber.js';
import parseURL from 'url-parse';

// Services
import { postPayInvoice, postPayInvoiceV2 } from './api';

// Utils
import { zebe } from '../utils/zebe';
import { decodeInvoice } from '../utils/invoices';
import { handleFirstCashOutEvent } from '../utils/cash-out';
import { makePayerData, getDescription, getIdentifierUsername, localSetLnurlPaidStuff } from '../utils/lnurl';
import { toastError } from '../utils/toast';

// Analytics
import { trackAppCashOutAttempt } from '../analytics/mixpanel/events';

// Types
import type { LightningAddressType } from '../types/lightning-address';
import { PaymentType } from '../types/wallet/invoice';
import { CashoutType } from '../constants/cash-out';

export const doLnurlFetchInvoiceAndPay = async (
  amount: string | number,
  comment: string | null | undefined,
  params: Record<string, any>,
  walletId: string,
  payerUsername: string,
  memo?: string | null | undefined
): Promise<any> => {
  const { metadata, callback, decodedMetadata, payerData: payerDataSpec } = params;
  const connector = callback.includes('?') ? '&' : '?';
  let LNURL_FETCH = `${callback}${connector}amount=${amount}`;

  if (comment && comment !== '') {
    LNURL_FETCH += `&comment=${comment}`;
  }

  if (payerDataSpec) {
    const payer = makePayerData(payerDataSpec, payerUsername);

    if (payer) {
      LNURL_FETCH += `&payerdata=${JSON.stringify(payer)}`;
    }
  }

  let res;
  let response: {
    status?: string;
    reason?: string;
    pr?: string;
    successAction?: {
      tag: string;
      description: string;
      url: string;
    };
  } = {};

  try {
    // eslint-disable-next-line no-undef
    // nosemgrep
    res = await fetch(LNURL_FETCH, {
      method: 'GET',
    });
    response = await res.json();
  } catch (error) {
    throw {
      title: 'Error',
      description: 'Could not get invoice from provider.',
    };
  }

  if (response.status === 'ERROR') {
    const { host } = parseURL(callback);
    throw {
      title: 'Error',
      description: `${host} returned an error: ${response.reason}`,
    };
  }

  let invoiceDetails = null;

  // If response returns with a valid BOLT11 Invoice
  if (response.pr) {
    // Decode invoice and make sure amounts are correct
    invoiceDetails = decodeInvoice(response.pr);
  }

  if (!invoiceDetails) {
    throw {
      title: 'Provider Error',
      description: 'Could not decode payment details from provider. Try again.',
    };
  }

  // If the provided BOLT11 invoice is of correct amount
  const bnAmount = new BigNumber(amount);
  const bnInvoiceAmount = new BigNumber(invoiceDetails.amount);

  if (!bnInvoiceAmount.isGreaterThan(0) || !bnInvoiceAmount.isEqualTo(bnAmount)) {
    throw {
      title: 'Provider Error',
      description: `Got invoice with an invalid amount. Expected ${bnAmount.toString()}msat, got ${
        invoiceDetails.amount
      }msat.`,
    };
  }

  const [err, result] = await zebe(
    postPayInvoice({
      walletId,
      invoice: response.pr,
      description: memo || getDescription(decodedMetadata),
    })
  );

  if (err) {
    trackAppCashOutAttempt({
      type: PaymentType.Lnurl,
      amount_sats: amount as number,
      tx_result: false,
      tx_error_message: err?.message,
      tx_error_code: err?.code ? String(err?.code) : '',
    });
    throw {
      title: 'Payment Error',
      description: 'Could not perform payment.',
    };
  }

  if (result) {
    await localSetLnurlPaidStuff(result.data.data.transactionId, {
      domain: parseURL(callback).host,
      username: getIdentifierUsername(decodedMetadata),
      metadata,
      chosenComment: comment && comment !== '' ? comment : null,
      successAction: response.successAction,
      preimage: result.data.data.preimage,
    });
    handleFirstCashOutEvent({ type: PaymentType.Lnurl });
    trackAppCashOutAttempt({
      type: PaymentType.Lnurl,
      amount_sats: amount as number,
      tx_result: true,
    });
    return {
      paymentResponse: result.data,
      successAction: response.successAction,
      preimage: result.data.data.preimage,
    };
  }
};

export const doLnurlPay = async ({
  amount,
  description,
  params,
  type,
  cashoutOption,
  disclosureIds,
}: {
  amount: string | number;
  description?: string | null;
  params: {
    metadata?: Array<[string, string]> | null;
    callback?: string | null;
    decodedMetadata?: Array<[string, string]> | null;
    address: string;
  };
  disclosureIds?: number[];
  type?: PaymentType | null;
  cashoutOption?: CashoutType | null;
}): Promise<any> => {
  try {
    const { metadata, callback, decodedMetadata, address } = params;

    const [err, result] = await zebe(
      postPayInvoiceV2({
        lnAddress: address,
        amount,
        description: description ?? (decodedMetadata ? getDescription(decodedMetadata) : ''),
        disclosureIds,
      })
    );

    if (err) {
      // Track cash out attempt
      trackAppCashOutAttempt({
        type: type || PaymentType.Lnurl,
        cashout_method: cashoutOption,
        amount_sats: amount as number,
        tx_result: false,
        tx_error_message: err?.message,
        tx_error_code: err?.code ? String(err?.code) : '',
      });
      throw {
        title: 'Payment Error',
        description: 'Could not perform payment.',
      };
    }

    if (result) {
      await localSetLnurlPaidStuff(result.data.data.transactionId, {
        domain: callback ? parseURL(callback).host : '',
        username: decodedMetadata ? getIdentifierUsername(decodedMetadata) : '',
        metadata: metadata || [],
        chosenComment: description && description !== '' ? description : null,
        preimage: result.data.data.preimage,
      });
      handleFirstCashOutEvent({ type: type || PaymentType.Lnurl });
      trackAppCashOutAttempt({
        type: type || PaymentType.Lnurl,
        cashout_method: cashoutOption,
        amount_sats: amount as number,
        tx_result: true,
      });
      return {
        paymentResponse: result.data,
        preimage: result.data.data.preimage,
      };
    }
  } catch (err) {
    trackAppCashOutAttempt({
      type: type || PaymentType.Lnurl,
      cashout_method: cashoutOption,
      amount_sats: amount as number,
      tx_result: false,
      tx_error_message: err?.message,
      tx_error_code: err?.code ? String(err?.code) : '',
    });
    toastError('There was an error. Please try again');
  }
};

export const queryLightningAddress = async (input: string): Promise<LightningAddressType | null | undefined> => {
  const spl = input.split('@');

  if (spl.length !== 2) {
    return null;
  }

  const [username, domain] = spl;

  if (spl[1].indexOf('.') === -1) {
    return null;
  }

  const url = `https://${domain}/.well-known/lnurlp/${username}`;

  try {
    // eslint-disable-next-line no-undef
    const res = await fetch(url);
    const resp = await res.json();
    const imageEntry = JSON.parse(resp.metadata).find(([k]) => k.startsWith('image/'));
    return {
      ...resp,
      domain,
      username,
      address: input,
      decodedMetadata: JSON.parse(resp.metadata),
      image: imageEntry && `data:${imageEntry.join(',')}`,
    };
  } catch (_) {
    // No user information found on this Lightning Address
    return null;
  }
};
