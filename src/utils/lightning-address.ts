import type { TransactionType } from '../types/wallet/transaction';

export const pickAddressAndComment = (
  tx: TransactionType
):
  | {
      address: string;
      comment: string;
    }
  | null
  | undefined => {
  if (!tx || !tx.description) {
    return null;
  }

  const match = tx.description.match(/^to ([^@ ]+@[^: ]+):? *(.*)?/);

  if (match) {
    // eslint-disable-next-line no-unused-vars
    const [, address, comment] = match;
    return {
      address,
      comment,
    };
  }

  return null;
};

export const handleAtSign = (domain: string) => (domain.includes('@') ? domain : `@${domain}`);

export const removeTrailingSlash = (url: string) => url.replace(/\/$/, '');
