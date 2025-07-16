// Actions
import { oauth } from '../../actions/oauth';

// Constants
import { TWO_FACTOR_LOGIN_ROUTE } from '../../constants/routes';

// Mock Utils
import { waitFor } from '../../../.jest/wait-for-override';
import { mockErrorResponseCustom, mockSuccessResponse } from '../../../.jest/mock-utils';

// Services
import * as API from '../../services/api';
import * as navigationServices from '../../router/navigation-service';

// Store
import { setupStore } from '../../store';

// Utils
import * as toast from '../../utils/toast';
import * as analytics from '../../utils/analytics';
import { GOOGLE_TYPE } from '../../constants/auth';

jest.mock('react-native-app-auth');
jest.mock('../../services/api');
jest.mock('../../router/navigation-service');

const apiSpyPostOAuth = jest.spyOn(API, 'postOAuth');
const apiSpyGetUser = jest.spyOn(API, 'getUser');
const apiSpyPostRegisterFcm = jest.spyOn(API, 'postRegisterUserFCMToken');

const analyticsSpy = jest.spyOn(analytics, 'getAdId');

const toastErrorSpy = jest.spyOn(toast, 'toastError');

jest.doMock('react-native/Libraries/AppState/AppState', () => ({
  currentState: 'active',
}));

jest.mock('react-native-app-auth', () => ({
  authorize: jest.fn(() => ({ test: null })),
}));

const fakeUser = {
  user: {
    claimedBy: null,
    consumerId: null,
    createdAt: '2023-08-02T14:49:13.802Z',
    devSandboxWalletId: null,
    devWalletId: null,
    email: 'cristiano.martins@zebedee.io',
    entities: [],
    hasFinishedTutorialDashboard: false,
    hasFinishedTutorialMobile: false,
    id: '404be657-57b9-4bee-98aa-2ad4bd747bd4',
    image:
      'https://cdn.zebedee.io/uploads/5f9b3b4a-3b6d-472a-a1fc-3bd651120656_1930355E-7A20-427E-9150-128A56FC6A16.jpg',
    is2faEnabled: false,
    isAdmin: false,
    isEmailVerified: true,
    isFeatureBrowserExtensionEnabled: true,
    isFeatureDiscordBotEnabled: true,
    isFeatureStreamerExtensionEnabled: true,
    isFeatureTelegramBotEnabled: true,
    isFeatureTwitchExtensionEnabled: false,
    isIdVerified: false,
    isPublicPayPageEnabled: true,
    name: 'asdad',
    oauthId: null,
    oauthType: null,
    pin: null,
    publicBio: 'Welcome to my zbd.gg page!',
    publicStaticCharge:
      'lnurl1dp68gurn8ghj7ctsdyh85etzv4jx2efwd9hj7a3s9aex2ut4v4ehgttnw3shg6tr943ksctjvajhxtejxyuxzepevs6z6efevscj6dpn89sj6wpsvccj6c34xsuxzcnpxu6rgde5wsyt9w',
    shouldReceiveEmail: false,
    shouldReceiveNotifications: true,
    social: {},
    status: 'active',
    totpSecret: null,
    uniqueDeviceId: null,
    updatedAt: '2024-08-21T17:31:21.731Z',
    usedInvitationCode: 'mobilewallet52cb3941afa3fa1cc869cbeta',
    userType: 'normal',
    userWalletId: '1fc98277-9dd9-4da1-b78a-1164bcf73583',
    username: 'sssd',
    usernameLower: null,
  },
};

describe('OAuth Actions', () => {
  let _store = setupStore();

  beforeEach(() => {
    _store = setupStore();
    jest.clearAllMocks();
  });

  it('oauth thunk non-Apple - shows toast for unsupported region', async () => {
    apiSpyPostOAuth.mockImplementation(() =>
      mockErrorResponseCustom({ message: 'IP address within not-allowed region::' })
    );
    await _store.dispatch(oauth({ oauthProvider: GOOGLE_TYPE }));
    await waitFor(() =>
      expect(toastErrorSpy).toHaveBeenCalledWith(
        'Unfortunately we cannot serve users in your region. Contact support to learn more.',
        { message: 'IP address within not-allowed region::' }
      )
    );
  });

  it('oauth thunk non-Apple - shows default toast on error', async () => {
    apiSpyPostOAuth.mockImplementation(() => mockErrorResponseCustom({ message: '' }));
    await _store.dispatch(oauth({ oauthProvider: GOOGLE_TYPE }));
    await waitFor(() =>
      expect(toastErrorSpy).toHaveBeenCalledWith('Error signing in.', {
        message: '',
      })
    );
  });

  it('oauth thunk non-Apple - with 2fa navigates to two factor login route', async () => {
    const navigateSpy = jest.spyOn(navigationServices, 'navigate');
    // @ts-expect-error 2322
    analyticsSpy.mockImplementationOnce(() => 1);
    const fakeUser = {
      user: {
        is2faEnabled: true,
        id: '123',
        sessionId: 'session123',
        isNewUser: true,
      },
    };
    apiSpyPostOAuth.mockImplementation(() =>
      mockSuccessResponse({
        data: fakeUser,
        success: true,
      })
    );

    await _store.dispatch(oauth({ oauthProvider: GOOGLE_TYPE }));

    expect(navigateSpy).toHaveBeenCalledWith(TWO_FACTOR_LOGIN_ROUTE, fakeUser);
  });

  it('oauth thunk non-Apple - without 2fa fetches user and puts userId in global state (this makes the app render the Home route)', async () => {
    apiSpyPostOAuth.mockImplementation(() =>
      mockSuccessResponse({
        data: fakeUser,
        success: true,
      })
    );
    apiSpyGetUser.mockImplementation(() =>
      mockSuccessResponse({
        data: fakeUser.user,
        success: true,
      })
    );

    apiSpyPostRegisterFcm.mockImplementation(() =>
      mockSuccessResponse({
        data: {},
        success: true,
      })
    );

    await _store.dispatch(oauth({ oauthProvider: GOOGLE_TYPE }));

    expect(API.postRegisterUserFCMToken).toHaveBeenCalled();
    expect(_store.getState().account.data.id).toMatch(fakeUser.user.id);
  });
});
