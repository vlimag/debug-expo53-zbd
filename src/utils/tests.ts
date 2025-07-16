// Constants
import { E2E_CTA_BTN } from '../constants/tests';

// Types
import { OfferWall } from '../types/earn/common';

export const getOfferwallCtaButtonTestId = ({ offerwall, tab }: { offerwall: OfferWall; tab?: string }) =>
  `${E2E_CTA_BTN}${offerwall}${tab ? `-${tab}` : ''}`;
