import { OnOfferClickType, ZbdOfferType } from '../../../types/earn/zbd-offers';

// Utils
import { navigate } from '../../../router/navigation-service';

// Constants
import { QUEST_DETAILS_ROUTE } from '../../../constants/routes';

export const useOnOfferClick = () => {
  const onClick: OnOfferClickType = (data: { offer: ZbdOfferType }) => {
    navigate(QUEST_DETAILS_ROUTE, {
      offerData: data,
    });
  };

  return onClick;
};
