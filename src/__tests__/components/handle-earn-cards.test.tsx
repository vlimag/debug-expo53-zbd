import React from 'react';

// Components
import { EarnAdsComponent } from '../../components/earn/handle-earn-cards';

// Test utils
import { setupStore } from '../../store';
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { sleep } from '../../../.jest/mock-utils';
import { waitFor } from '../../../.jest/wait-for-override';

// Constants
import { BANNER_SECTION_ID, EARN_CARD_WRAPPER_ID } from '../../constants/tests';
import { EarnTab } from '../../constants/earn';

// Providers
import { TapResearchProvider } from '../../providers/tap-research-provider';

const adsConfig = {
  data: {
    surveys: [],
    prompt_id_verification: false,
    earn: [
      {
        offerwall: 'surveys',
        card_graphic_url: '',
        card_icon_url: '',
        card_subtitle: '',
        card_title: '',
        card_type: 'large',
        is_leaving_app: false,
        order: 0,
        id: 'a',
        badge: null,
        custom_open_url: null,
      },
      {
        offerwall: 'poll',
        card_graphic_url: '',
        card_icon_url: '',
        card_subtitle: '',
        card_title: '',
        card_type: 'large',
        is_leaving_app: false,
        order: 1,
        id: 'b',
        badge: null,
        custom_open_url: null,
      },
      {
        offerwall: 'bitlabs',
        card_graphic_url: '',
        card_icon_url: '',
        card_subtitle: '',
        card_title: '',
        card_type: 'large',
        is_leaving_app: false,
        order: 2,
        id: 'c',
        badge: null,
        custom_open_url: null,
      },
    ],
    for_you: [],
    quests: [],
    arcade: [],
    applovin: false,
    applovin_payout: 0,
    banxa: false,
    coinbase: false,
    coinbase_bonus: false,
    coinbase_offer_url: null,
    daily_quest_avg_payout: 0,
    gokart: false,
  },
};
const onboardingQuest = {
  data: [],
};
const useAds = jest.fn(() => adsConfig);
jest.setTimeout(30000);
jest.mock('react-native-localize', () => ({
  __esModule: true,
  getCountry: jest.fn(() => 'US'),
}));
jest.mock('../../utils/analytics', () => ({
  __esModule: true,
  getAdId: jest.fn(),
}));
jest.mock('../../hooks/query/useAds', () => ({
  __esModule: true,
  useAds: jest.fn(() => adsConfig),
}));
jest.mock('../../hooks/query/useOnboardingQuest', () => ({
  __esModule: true,
  useOnboardingQuest: jest.fn(() => onboardingQuest),
}));
const initialState = {
  ...initialAppState,
  account: {
    isFetching: false,
    isLoggingIn: false,
    hasUserRequestedDeletion: [],
    deviceLocation: 'BR',
    twoFactorAuth: {
      dataUrl: '',
      totpKey: '',
      isValidToken: false,
      userId: '',
      sessionId: '',
    },
    data: {
      id: '83b5e69d-63dd-4e2c-ac2d-a29a91fc3a46',
      name: 'cristiano martins',
      username: 'csmartins',
      email: 'criszebedee2@hotmail.com',
      isEmailVerified: true,
      shouldReceiveEmail: false,
      shouldReceiveNotifications: true,
      consumerId: null,
      userWalletId: '9a582a97-b78f-4d91-b70e-069c1f82d5ba',
      uniqueDeviceId: null,
      devWalletId: null,
      totpSecret: null,
      pin: null,
      is2faEnabled: false,
      userType: 'normal',
      image: null,
      usedInvitationCode: 'mobilewallet52cb3941afa3fa1cc869cbeta',
      hasFinishedTutorialMobile: false,
      hasFinishedTutorialDashboard: false,
      oauthType: null,
      oauthId: null,
      createdAt: '2023-09-05T20:56:33.862Z',
      updatedAt: '2023-09-25T11:21:23.091Z',
      isIdVerified: false,
      publicStaticCharge:
        'lnurl1dp68gurn8ghj7ctsdyh85etzv4jx2efwd9hj7a3s9aex2ut4v4ehgttnw3shg6tr943ksctjvajhxtecv3jkxd348quz6e3s89jj6dp4v3sj6c33vyuj6dry8yexywfjxver2ctp052dax',
      isPublicPayPageEnabled: true,
      publicBio: 'Welcome to my zbd.gg page!',
      isAdmin: false,
      status: 'active',
      isFeatureDiscordBotEnabled: true,
      isFeatureTelegramBotEnabled: true,
      isFeatureBrowserExtensionEnabled: true,
      isFeatureTwitchExtensionEnabled: false,
      claimedBy: null,
      isFeatureStreamerExtensionEnabled: true,
      devSandboxWalletId: null,
      entities: [],
      social: {},
    },
    error: null,
    oauthError: null,
  },
  polls: {
    config: {
      payout_amount: 100,
      unit: 'sats',
    },
    results: null,
    statuses: {
      '20461d34-5221-4f28-b59b-3ab09f73be0b': {
        answer: undefined,
        status: false,
      },
    },
    todaysPoll: {
      answer_choice_a: 'Hello',
      answer_choice_b: 'Ms Jackson',
      answer_choice_c: "Drop it like it's hot",
      answer_choice_d: 'Sweet Home Alabama',
      id: '20461d34-5221-4f28-b59b-3ab09f73be0b',
      question: "What's your signature karaoke song?",
      type: 'poll',
    },
  },
};
const store = setupStore(initialState);
describe('EarnAdsComponent', () => {
  it('renders without crashing', async () => {
    const { findByTestId } = renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <EarnAdsComponent adsError={null} setEarnLoaded={jest.fn()} />
      </TapResearchProvider>,
      {
        store,
      }
    );
    const wrapper = await findByTestId(EARN_CARD_WRAPPER_ID);
    expect(wrapper).toBeDefined();
  });
  it('renders earn unavailable when it should', async () => {
    const { getByText } = renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <EarnAdsComponent setEarnLoaded={jest.fn()} />
      </TapResearchProvider>,
      {
        store,
      }
    );
    await waitFor(() => expect(getByText('Earn is currently out of order')).toBeDefined());
  });
  it('renders in the expected order given the right data', async () => {
    const { findAllByTestId } = renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <EarnAdsComponent
          tab={EarnTab.EARN}
          onRetry={() => {}}
          adsError={null}
          // @ts-expect-error 2322 importing enum types to complete config makes test fail so ignoring the type error here
          adsConfig={useAds().data}
          setEarnLoaded={jest.fn()}
        />
      </TapResearchProvider>,
      {
        store,
      }
    );
    await sleep(1000);
    const banners = await findAllByTestId(new RegExp(`${BANNER_SECTION_ID}`));
    expect(banners.length).toBe(3);
    adsConfig.data.earn.forEach((val, index) => {
      if (val) {
        const banner = banners[index - 1];
        if (banner) {
          const testIdOfBanner = banner.props.testID;
          expect(testIdOfBanner).toBe(`${BANNER_SECTION_ID}_${val.offerwall}`);
        }
      }
    });
  });
});
