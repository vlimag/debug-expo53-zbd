// Types
import { OfferwallType } from '../types/earn/common';

// Assets
import adjoeLogo from '../assets/images/earn/rounded/adjoe.png';
import bitlabsLogo from '../assets/images/earn/rounded/bitlabs.png';
import cpxLogo from '../assets/images/earn/rounded/cpx.png';
import videoLogo from '../assets/images/earn/rounded/video.png';
import zbdOffersLogo from '../assets/images/earn/rounded/zbd_offers.png';
import defaultLogo from '../assets/images/earn/rounded/default.png';
import pollLogo from '../assets/images/earn/rounded/poll.png';
import tapLogo from '../assets/images/earn/rounded/tap.png';

export const getOfferwallLogo = ({ offerwall }: { offerwall: OfferwallType }) => {
  switch (offerwall) {
    case OfferwallType.adjoe:
      return adjoeLogo;
    case OfferwallType.bitlabs:
      return bitlabsLogo;
    case OfferwallType.cpx:
      return cpxLogo;
    case OfferwallType.video:
      return videoLogo;
    case OfferwallType.zbd_offers:
      return zbdOffersLogo;
    case OfferwallType.poll:
      return pollLogo;
    case OfferwallType.tap:
      return tapLogo;
    default:
      return defaultLogo;
  }
};

export const getButtonTestIdForRoute = ({ routeName }: { routeName: string }) => {
  return `${routeName}-tab-button`;
};

export const getEarnActivityListItemTestId = ({ title }: { title: string }) => {
  return `earn-activity-list-item-${title}`;
};
