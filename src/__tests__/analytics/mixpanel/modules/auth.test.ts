// Utils
import { capitalize } from '../../../../utils/string';

// Services
import { getVisitorIdFromAPIHeader } from '../../../../services/api';

// Analytics
import { trackAuthAttempt } from '../../../../analytics/mixpanel/events';
import { authAnalytics } from '../../../../analytics/mixpanel/modules/auth';

// Constants
import {
  LOGIN_SUCCESS,
  LOGIN_SUCCESS_WITHOUT_2FA,
  LOGIN_ERROR,
  SIGN_UP_ERROR,
  OAUTH_SUCCESS,
  OAUTH_SUCCESS_WITHOUT_2FA,
  OAUTH_ERROR,
  SIGN_UP_SUCCESS,
  LOGOUT,
} from '../../../../constants/actions';

jest.mock('../../../../analytics/mixpanel/events', () => ({
  trackAuthAttempt: jest.fn(),
  trackSignIn: jest.fn(),
  trackSignInOld: jest.fn(),
  trackSignUp: jest.fn(),
  trackSignUpOld: jest.fn(),
  trackSignOut: jest.fn(),
}));

const mockMixPanelIdentify = jest.fn();
const mockMixPanelUnregisterSuperProperty = jest.fn();

jest.mock('mixpanel-react-native', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    Mixpanel() {
      return {
        getPeople: () => ({ set: () => {} }),
        init: () => {},
        getDistinctId: () => {},
        identify: mockMixPanelIdentify,
        registerSuperProp: () => {},
        registerSuperProperties: () => {},
        flush: () => {},
        unregisterSuperProperty: mockMixPanelUnregisterSuperProperty,
      };
    },
  };
});

jest.mock('../../../../services/api');
jest.mock('../../../../utils/dynamic-links');
jest.mock('../../../../utils/string');

jest.mock('@react-native-firebase/analytics');
jest.mock('../../../../services/firebase-events');

jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');

  RN.NativeModules.SettingsManager = {
    settings: { AppleLocale: 'en_en' },
  };

  return RN;
});

jest.mock('react-native/Libraries/Utilities/Platform', () => {
  const platform = {
    OS: 'ios',
    select: undefined,
  };
  const select = jest.fn().mockImplementation((obj) => {
    const value = obj[platform.OS];
    return !value ? obj.default : value;
  });
  platform.select = select;
  return platform;
});

describe('authAnalytics', () => {
  const user = {
    id: '123',
    email: 'test@example.com',
    username: 'testuser',
    image: 'testimage',
    isEmailVerified: true,
    isIdVerified: true,
    is2faEnabled: true,
  };

  const payload = {
    data: { email: 'test@example.com' },
    error: { message: 'Error message', clientRoute: 'route', clientAction: 'action' },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('handles LOGIN_SUCCESS', async () => {
    await authAnalytics[LOGIN_SUCCESS]({ payload: user });
    expect(mockMixPanelIdentify).toHaveBeenCalledWith(user.id);
  });

  it('handles LOGIN_SUCCESS_WITHOUT_2FA', async () => {
    await authAnalytics[LOGIN_SUCCESS_WITHOUT_2FA]({ payload: user });
    expect(mockMixPanelIdentify).toHaveBeenCalledWith(user.id);
  });

  it('handles LOGIN_ERROR', async () => {
    (getVisitorIdFromAPIHeader as jest.Mock).mockReturnValue('visitorId');
    authAnalytics[LOGIN_ERROR]({ payload });
    expect(trackAuthAttempt).toHaveBeenCalled();
  });

  it('handles SIGN_UP_ERROR', async () => {
    (getVisitorIdFromAPIHeader as jest.Mock).mockReturnValue('visitorId');
    authAnalytics[SIGN_UP_ERROR]({ payload });
    expect(trackAuthAttempt).toHaveBeenCalled();
  });

  it('handles OAUTH_SUCCESS', async () => {
    (capitalize as jest.Mock).mockReturnValue('Google');
    authAnalytics[OAUTH_SUCCESS]({ payload: user, meta: { oauthProvider: 'google', isNewUser: true } });
    expect(mockMixPanelIdentify).toHaveBeenCalledWith(user.id);
  });

  it('handles OAUTH_SUCCESS_WITHOUT_2FA', async () => {
    (capitalize as jest.Mock).mockReturnValue('Google');
    authAnalytics[OAUTH_SUCCESS_WITHOUT_2FA]({
      payload: user,
      meta: { oauthProvider: 'google', isNewUser: false },
    });
    expect(mockMixPanelIdentify).toHaveBeenCalledWith(user.id);
  });

  it('handles OAUTH_ERROR', async () => {
    (getVisitorIdFromAPIHeader as jest.Mock).mockReturnValue('visitorId');
    authAnalytics[OAUTH_ERROR]({ payload });
    expect(trackAuthAttempt).toHaveBeenCalled();
  });

  it('handles SIGN_UP_SUCCESS', async () => {
    authAnalytics[SIGN_UP_SUCCESS]({ payload: user });
    expect(mockMixPanelIdentify).toHaveBeenCalledWith(user.id);
  });

  it('handles LOGOUT', async () => {
    authAnalytics[LOGOUT]({ payload: '' });
    expect(mockMixPanelUnregisterSuperProperty).toHaveBeenCalledWith('zbd_user_id');
  });
});
