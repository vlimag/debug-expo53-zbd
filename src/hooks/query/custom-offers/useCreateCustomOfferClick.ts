import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useMutation } from 'react-query';

// Services
import { createCustomOfferClick } from '../../../services/api';
import { newRelicLog } from '../../../services/new-relic';

// Selectors
import { selectAccountUserId } from '../../../selectors/account';

// Utils
import { zebe } from '../../../utils/zebe';

import type { CustomOffersType } from '../../../types/launch-data';

export type ClickResult = {
  id: string;
  custom_offer_id: string;
  offer_url: string;
  amount_sats: number;
  title: string;
  subtitle: string;
  success?: boolean;
  data?: ClickResult;
};

export type UseCreateCustomOfferClickReturn = {
  data: ClickResult | undefined;
  isFetching: boolean;
  isLoading: boolean;
  isError: unknown;
  createClick: ({ offer }: { offer: CustomOffersType }) => void;
  createClickAsync: ({ offer }: { offer: CustomOffersType }) => Promise<ClickResult | undefined>;
};

export const useCreateCustomOfferClick = (): UseCreateCustomOfferClickReturn => {
  const userId = useSelector(selectAccountUserId);

  const postClick = useCallback(
    async ({ offer }: { offer: CustomOffersType }): Promise<ClickResult> => {
      if (!userId) throw new Error('Missing userId');

      const [error, result] = await zebe(
        createCustomOfferClick({
          customOfferId: offer.id,
          trackingPlatform: offer.tracking_platform,
          amountSats: offer.amount_sats,
          title: offer.title,
          subtitle: offer.subtitle,
          offerUrl: offer.offer_url,
        })
      );

      if (error || !result?.data?.success) {
        newRelicLog({
          message: 'Failed to create offer click',
          error,
          eventName: 'app_failed_create_custom_offer_click',
        });
        throw new Error('Failed to create custom offer click');
      }

      return result.data.data as ClickResult;
    },
    [userId]
  );

  const mutation = useMutation(postClick, { retry: 2 });

  return {
    data: mutation.data,
    isFetching: mutation.isLoading,
    isLoading: mutation.isLoading,
    isError: mutation.isError,
    createClick: mutation.mutate,
    createClickAsync: mutation.mutateAsync,
  };
};
