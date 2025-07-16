import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';

// Selectors
import { selectIdVerified } from '../../../selectors/account';

// Components
import { PromoCard } from '../promo-card';

// Actions
import { showOfferwall } from '../../../actions/mixpanel-specifics';

// Hooks
import { useAppDispatch } from '../../../hooks/redux';
import { usePromo } from '../../../hooks/earn-screen/usePromo';

// Constants
import { BITLABS_EARN_CARD_WRAPPER_ID } from '../../../../e2e/test/constants';
import { BITLABS_TYPE } from '../../../constants/earn';

// Utils
import { navigateBitlabs } from '../../../utils/earn';

// Types
import { WrapperRenderProp } from '../../../types/earn';
import { TrackOfferwallEarnCard } from '../../../types/analytics';

type Props = {
  onCloseBanner?: () => void;
  renderProp?: WrapperRenderProp;
  magicReceipts?: boolean;
};

export const BitlabsCard = ({ onCloseBanner, renderProp, magicReceipts }: Props) => {
  const { shouldRenderPromo, onPromoFinished, promoData } = usePromo({
    type: BITLABS_TYPE,
    callingBackOnFinish: true,
  });

  const isIdVerified = useSelector(selectIdVerified);

  const dispatch = useAppDispatch();

  const handleBitlabs = useCallback(async () => {
    // when going to magic receipts we do not render the screen below
    await navigateBitlabs({ isIdVerified, magicReceipts });
    !!showOfferwall &&
      dispatch(
        showOfferwall({
          earnCard: TrackOfferwallEarnCard.BITLABS,
        })
      );
  }, [isIdVerified, magicReceipts]);

  const handleCloseBanner = useCallback(() => {
    onCloseBanner();
  }, [onCloseBanner]);

  const handleOnFinishPromo = useCallback(() => onPromoFinished(), [handleCloseBanner, onPromoFinished]);

  if (renderProp) {
    return renderProp(handleBitlabs);
  }

  if (shouldRenderPromo) {
    return (
      <PromoCard
        onClick={handleBitlabs}
        firstTextCta="Take surveys and earn sats!"
        secondTextCta="See Surveys"
        data={promoData}
        accessibilityLabel={BITLABS_EARN_CARD_WRAPPER_ID}
        onFinish={handleOnFinishPromo}
        onCloseBanner={handleCloseBanner}
      />
    );
  }

  return null;
};
