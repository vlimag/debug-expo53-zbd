// Utils
import { zebe } from '../../../utils/zebe';

// Analytics
import { trackOfferClick } from '../../../analytics/mixpanel/events';

// Constants
import { FeaturesEnum } from '../../../constants/analytics';

// Services
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';
import { getZbdOfferLink } from '../../../services/api';

type GetOfferLinkProps = {
  offerId?: string;
  offerName?: string;
  reward?: number;
  viewId?: string;
  gkViewId?: string;
};

export const useGetOfferLink = ({ setIsLoadingLink }: { setIsLoadingLink: (value: boolean) => void }) => {
  const getOfferLink = async ({ offerId, viewId, gkViewId, offerName, reward }: GetOfferLinkProps) => {
    if (!offerId) return null;
    setIsLoadingLink(true);
    try {
      const [error, result] = await zebe(
        getZbdOfferLink({
          offerId,
          viewId,
          gkViewId,
        })
      );
      if (error) {
        // Tracking in NR
        newRelicLog({
          message: 'Error fetching offer link',
          eventName: 'app_offer_link_error',
          level: NewRelicLogLevel.Error,
          error,
          errorMessage: JSON.stringify(error),
          feature: FeaturesEnum.ZbdOffers,
          action: 'getOfferLink',
        });
        throw error;
      }

      const offerLink = result?.data?.data?.offerLink || '';

      trackOfferClick({
        offerName,
        offerId,
        amountSats: reward,
        offerLink,
      });

      return offerLink;
    } catch (err) {
      console.error('Failed fetching offer link:', err);
    } finally {
      setIsLoadingLink(false);
    }
  };

  return {
    getOfferLink,
  };
};
