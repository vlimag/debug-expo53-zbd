import React, { CSSProperties, FC } from 'react';
import moment from 'moment-timezone';
import styled from 'styled-components/native';

// Assets
import surveyLottie from '../assets/images/earn/lottie/survey.json';
import adgateIOS from '../assets/images/earn/arcade-ios.png';
import fwbLottie from '../assets/images/earn/lottie/fwb.json';
import pollLottie from '../assets/images/earn/lottie/poll.json';
import receiptsLottie from '../assets/images/earn/lottie/receipts.json';
import videoLottie from '../assets/images/earn/lottie/video.json';
import offersLottie from '../assets/images/earn/lottie/offers.json';
import zbdOffersStaticImg from '../assets/images/earn/zbd-offers/earn-card-img.png';
import questsTitleImg from '../assets/images/earn/zbd-offers/quests.png';
import adjoeAppBuffet from '../assets/images/earn/adjoe/icon_appbuffet.png';

// Type
import { RenderProp } from '../types/earn';

// Components
import { BitlabsCardMagicReceipts } from '../components/earn/bitlabs/bitlabs-card-magic-receipts';
import { BitlabsMiddleCard } from '../components/earn/bitlabs/bitlabs-middle-card';
import { TapResearchMiddleCard } from '../components/earn/tap-research/tapresearch-middle-card';
import { SurveysMiddleCard } from '../components/earn/surveys/surveys-middle-card';
import { AdgateMiddleCard } from '../components/earn/adgate/adgate-middle-card';
import { BitlabsCard } from '../components/earn/bitlabs/bitlabs-card';
import { TapResearchCard } from '../components/earn/tap-research/card';
import { PollSection } from '../components/poll/poll-section';
import { ApplovinMiddleCard } from '../components/earn/applovin/applovin-middle-card';
import { RevuMiddleCard } from '../components/earn/revu/revu-middle-card';
import { BoldLabel } from '../components/atoms/styled-atoms/styled';

// Constants
import { AFFILIATE_ROUTE, SURVEYS_ROUTE } from './routes';
import { BANNER_SECTION_ID_BITLABS } from './tests';
import { SURVEYS_CTA_TITLE, TAP_RESEARCH_CTA_TITLE } from './earn';
import { typo } from '../theme';

// Utils
import { navigate } from '../router/navigation-service';
import { addPlural } from '../utils/string';

// Hooks
import { useAds } from '../hooks/query/useAds';
import { ZbdOffersMiddleCard } from '../components/earn/zbd-offers/zbd-offers-middle-card';
import { AdjoeAppBuffetMiddleCard } from '../components/earn/adjoe/adjoe-app-buffet-middle-card';

const RichText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.regular}px;
`;

const challengesDesc = 'Play games and\nearn by completing\nchallenges.';

const VideoDescription = () => {
  const { data } = useAds();

  return (
    <RichText>{`Watch a video, get ${data?.applovin_payout || ''}${
      data?.applovin_payout ? ' ' + addPlural('sat', data?.applovin_payout) + '!' : 'sats!'
    }`}</RichText>
  );
};

export const EARN_OFFERWALL_SECONDARY_PROPS: Record<
  string,
  {
    TITLE?: string;
    DESCRIPTION?: string;
    DESCRIPTION_RICH?: FC;
    MIDDLE_COMPONENT?: FC;
    IMAGE?: any;
    CTA?: Array<{ title: string; onPress?: () => void; testId?: string }>;
    PARENT_COMPONENT?: RenderProp | Array<RenderProp>;
    DESCRIPTION_IOS?: string;
    CTA_EXTERNAL_URL_IOS?: boolean;
    LOTTIE_IMAGE?: boolean;
    IMAGE_OFFSET_TOP?: number;
    TITLE_IMAGE?: any;
    GET_TIME_LEFT_CARD_DATA?: () => {
      endDate: moment.MomentInput;
      // optional - default will re-render component
      onFinish?: () => void;
      preffixText?: string;
      suffixText?: string;
    };
    style?: CSSProperties;
  }
> = {
  ADGATE_TYPE: {
    TITLE: 'Arcade',
    DESCRIPTION: challengesDesc,
    IMAGE: adgateIOS,
    LOTTIE_IMAGE: true,
    CTA_EXTERNAL_URL_IOS: true,
    MIDDLE_COMPONENT: AdgateMiddleCard,
  },
  BITLABS_TYPE: {
    PARENT_COMPONENT: BitlabsCard,
    TITLE: 'BitLabs',
    DESCRIPTION: 'Take surveys and earn\nsats for your thoughts.',
    IMAGE: surveyLottie,
    LOTTIE_IMAGE: true,
    MIDDLE_COMPONENT: BitlabsMiddleCard,
    CTA: [
      {
        title: 'Bitlabs',
        testId: BANNER_SECTION_ID_BITLABS,
      },
    ],
  },
  ADJOE_TYPE: {
    CTA_EXTERNAL_URL_IOS: true,
  },
  ADJOE_NON_GAMING_TYPE: {
    TITLE: 'App Buffet',
    DESCRIPTION: 'Come hungry for new apps.\nLeave stuffed with sats.',
    DESCRIPTION_IOS: 'Play games and earn \nsats while playing. ',
    MIDDLE_COMPONENT: AdjoeAppBuffetMiddleCard,
    IMAGE_OFFSET_TOP: -4,
    IMAGE: adjoeAppBuffet,
    LOTTIE_IMAGE: false,
    CTA_EXTERNAL_URL_IOS: true,
  },
  POLL_TYPE: {
    TITLE: 'Daily Poll',
    IMAGE: pollLottie,
    LOTTIE_IMAGE: true,
    MIDDLE_COMPONENT: PollSection,
    GET_TIME_LEFT_CARD_DATA: () => ({
      endDate: moment.utc().endOf('day'),
      preffixText: 'Next in ',
      suffixText: '',
    }),
    style: { marginTop: 6 },
  },
  TAP_TYPE: {
    PARENT_COMPONENT: TapResearchCard,
    TITLE: TAP_RESEARCH_CTA_TITLE,
    DESCRIPTION: 'Take surveys and earn\nsats for your thoughts.',
    IMAGE: surveyLottie,
    LOTTIE_IMAGE: true,
    MIDDLE_COMPONENT: TapResearchMiddleCard,
    CTA: [
      {
        title: TAP_RESEARCH_CTA_TITLE,
      },
    ],
  },
  SURVEYS_TYPE: {
    TITLE: 'Surveys',
    DESCRIPTION: 'Take surveys and earn\nsats for your thoughts.',
    IMAGE: surveyLottie,
    LOTTIE_IMAGE: true,
    MIDDLE_COMPONENT: SurveysMiddleCard,
    /**
     * If these titles change review showOfferwall() inside earn-card.tsx
     */
    CTA: [
      {
        title: SURVEYS_CTA_TITLE,
        onPress: () => navigate(SURVEYS_ROUTE),
      },
    ],
  },
  VIDEOS_TYPE: {
    TITLE: 'Quick Earn',
    DESCRIPTION_RICH: VideoDescription,
    IMAGE: videoLottie,
    LOTTIE_IMAGE: true,
    IMAGE_OFFSET_TOP: -8,
    MIDDLE_COMPONENT: ApplovinMiddleCard,
  },
  RECEIPTS_TYPE: {
    PARENT_COMPONENT: BitlabsCardMagicReceipts,
    TITLE: 'Receipts',
    DESCRIPTION: 'Get paid to shop for your\nfavorite brands.',
    IMAGE: receiptsLottie,
    LOTTIE_IMAGE: true,
    IMAGE_OFFSET_TOP: -20,
    CTA: [
      {
        title: 'Shop Now',
      },
    ],
  },
  FWB: {
    TITLE: 'Friends with\nBenefits',
    DESCRIPTION_RICH: () => (
      <>
        <RichText>Invite a friend and get a</RichText>
        <RichText style={{ marginBottom: 10 }}>
          <BoldLabel>20% match</BoldLabel> of their earnings!
        </RichText>
        <RichText style={{ marginBottom: 10 }}>
          Invite 5 friends and get a <BoldLabel>30% match</BoldLabel>!
        </RichText>
      </>
    ),
    IMAGE: fwbLottie,
    LOTTIE_IMAGE: true,
    CTA: [
      {
        title: 'Invite friends',
        onPress: () => navigate(AFFILIATE_ROUTE),
      },
    ],
  },
  REVU_TYPE: {
    PARENT_COMPONENT: TapResearchCard,
    TITLE: 'Quests',
    DESCRIPTION: 'Find great deals and earn\nsome sats!',
    IMAGE: offersLottie,
    LOTTIE_IMAGE: true,
    MIDDLE_COMPONENT: RevuMiddleCard,
    CTA_EXTERNAL_URL_IOS: true,
  },
  ZBD_OFFERS_TYPE: {
    TITLE_IMAGE: questsTitleImg,
    DESCRIPTION: 'See our highest paying\noffers and games!',
    IMAGE: zbdOffersStaticImg,
    LOTTIE_IMAGE: false,
    MIDDLE_COMPONENT: ZbdOffersMiddleCard,
    CTA_EXTERNAL_URL_IOS: true,
  },
};
