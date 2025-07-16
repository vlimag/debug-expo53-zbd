/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Mobile Wallet can not be copied and/or distributed without
 * the express permission of Zebedee, Inc. and its affiliates.
 */
// @ts-expect-error
import bolt11 from './vendor/bolt11.min';

type DecodedInvoiceUtilityType = {
  amount: string;
  lnRequest: string;
  description: string;
  destination: string;
  lnExpiresAt: string;
  descriptionHash: string;
};

/**
 * Decodes LN invoices
 * https://github.com/bitcoinjs/bolt11
 *
 * @param {string} invoice Lightning Network invoice
 * @returns {DecodedInvoiceUtilityType} formatted invoice payload
 */
export const decodeInvoice = (invoice: string): DecodedInvoiceUtilityType | null | undefined => {
  const decodedInvoice = bolt11.decode(invoice);
  const amount = decodedInvoice && decodedInvoice.millisatoshis;
  const destination = decodedInvoice && decodedInvoice.payeeNodeKey;
  const lnRequest = decodedInvoice && decodedInvoice.paymentRequest;
  const lnExpiresAt = decodedInvoice && decodedInvoice.timeExpireDateString;
  let description = '';
  let descriptionHash = '';

  // Kept until approved
  // if (BigNumber(amount).isLessThanOrEqualTo(0) || amount === null) {
  //   return null;
  // }
  if (decodedInvoice && decodedInvoice.tags && Array.isArray(decodedInvoice.tags)) {
    // Description
    const descriptionTagItem = decodedInvoice.tags.filter((item) => item.tagName === 'description');
    description = descriptionTagItem.length && descriptionTagItem[0] && descriptionTagItem[0].data;
    // Description Hash
    const descriptionHashTagItem = decodedInvoice.tags.filter((item) => item.tagName === 'purpose_commit_hash');
    descriptionHash = descriptionHashTagItem.length && descriptionHashTagItem[0] && descriptionHashTagItem[0].data;
  }

  // We match the shape of the legacy decodeInvoice method from `InvoiceType`
  const decodedInvoicePayload = {
    amount: String(amount),
    lnRequest: String(lnRequest),
    lnExpiresAt: String(lnExpiresAt),
    description: String(description),
    destination: String(destination),
    descriptionHash: String(descriptionHash),
  };
  return decodedInvoicePayload;
};

export const formatFriendlyInvoice = (invoice: string) => `${invoice.slice(0, 6)}...${invoice.slice(-6)}`;
