import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Components
import { ChangeGamertagScreen } from '../../screens/change-gamertag';
// Test utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { setupStore } from '../../store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { waitFor } from '../../../.jest/wait-for-override';
// API
import * as API from '../../services/api';

// Utils
import * as Toast from '../../utils/toast';

const toastSpy = jest.spyOn(Toast, 'toastSuccess');
const apiSpyGetUsernameAvailability = jest.spyOn(API, 'getUsernameAvailability').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      available: true,
    },
    success: true,
  })
);
jest.spyOn(API, 'patchUser').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      user: {
        id: '83b5e69d-63dd-4e2c-ac2d-a29a91fc3a46',
        name: 'cristiano martins',
        email: 'criszebedee2@hotmail.com',
        social: {},
        image: null,
        username: 'csmartins',
        consumerId: null,
        userType: 'normal',
        userWalletId: '9a582a97-b78f-4d91-b70e-069c1f82d5ba',
        is2faEnabled: false,
        entities: [],
        devWalletId: null,
        devSandboxWalletId: null,
        isEmailVerified: true,
        isIdVerified: false,
        shouldReceiveEmail: false,
        shouldReceiveNotifications: true,
      },
    },
    success: true,
  })
);
jest.mock('react-native-vector-icons/FontAwesome5');
const initialState = {
  ...initialAppState,
  account: {
    ...initialAppState.account,
    data: {
      claimedBy: null,
      consumerId: null,
      createdAt: '2023-09-05T20:56:33.862Z',
      devSandboxWalletId: null,
      devWalletId: null,
      email: 'criszebedee2@hotmail.com',
      entities: [],
      hasFinishedTutorialDashboard: false,
      hasFinishedTutorialMobile: false,
      id: '83b5e69d-63dd-4e2c-ac2d-a29a91fc3a46',
      image: null,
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
      name: 'cristiano martins',
      oauthId: null,
      oauthType: null,
      pin: null,
      publicBio: 'Welcome to my zbd.gg page!',
      publicStaticCharge:
        'lnurl1dp68gurn8ghj7ctsdyh85etzv4jx2efwd9hj7a3s9aex2ut4v4ehgttnw3shg6tr943ksctjvajhxtecv3jkxd348quz6e3s89jj6dp4v3sj6c33vyuj6dry8yexywfjxver2ctp052dax',
      shouldReceiveEmail: false,
      shouldReceiveNotifications: true,
      social: {},
      status: 'active',
      totpSecret: null,
      uniqueDeviceId: null,
      updatedAt: '2023-09-05T20:59:30.925Z',
      usedInvitationCode: 'mobilewallet52cb3941afa3fa1cc869cbeta',
      userType: 'normal',
      userWalletId: '9a582a97-b78f-4d91-b70e-069c1f82d5ba',
      username: 'csmartins',
    },
  },
};
const store = setupStore(initialState);
describe('ChangeGamertagScreen', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    expect(getByText('Change your Gamertag')).toBeDefined();
    expect(getByText('Changing your Gamertag will also change your Lightning Address.')).toBeDefined();
    expect(getByText('Save Gamertag')).toBeDefined();
    expect(getByText('Your current Gamertag')).toBeDefined();
  });
  it('shows loading state when user updates input', async () => {
    const { getByPlaceholderText, getByText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    expect(input).toBeDefined();
    fireEvent.changeText(input, 'csmartins1233191sd');
    await waitFor(() => expect(getByText('Checking Gamertag Availability..')).toBeDefined());
  });
  it('shows success message when gamertag is available', async () => {
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'csmartins1233191sd');
    await waitFor(() => expect(getByText('Gamertag Available')).toBeDefined());
  });
  it('shows error message when gamertag isnt available', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: false,
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'csmartins1233191sd');
    await waitFor(() => expect(getByText('Already in use')).toBeDefined());
  });
  it('shows error message when gamertag isnt available', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: false,
          reason: 'reserved',
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'csmartins1233191sd');
    await waitFor(() => expect(getByText('Reserved gamertag')).toBeDefined());
  });
  it('shows error when the gamertag is invalid', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: false,
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'csmartins1233191sd*');
    await waitFor(() => expect(getByText('Alphanumeric characters only.')).toBeDefined());
  });
  it('shows error when the gamertag is empty', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: false,
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, '');
    await waitFor(() => expect(getByText('Cannot be empty.')).toBeDefined());
  });
  it('shows error when the gamertag length is less than 3', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: false,
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'ab');
    await waitFor(() => expect(getByText('Needs 3 or more characters')).toBeDefined());
  });
  it('shows error when the gamertag length is bigger than 30', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: false,
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'abababababababababababababababab');
    await waitFor(() => expect(getByText('Needs 30 or less characters')).toBeDefined());
  });
  it('submits the form correctly and displays a toast', async () => {
    apiSpyGetUsernameAvailability.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          available: true,
        },
        success: true,
      })
    );
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeGamertagScreen />, {
      store,
    });
    const input = getByPlaceholderText('gamertag');
    fireEvent.changeText(input, 'csmartins1233191sd');
    await waitFor(() => expect(getByText('Gamertag Available')).toBeDefined());
    const button = getByText('Save Gamertag');
    expect(button).toBeDefined();
    fireEvent.press(button);
    await waitFor(() => expect(toastSpy).toHaveBeenCalledWith('Your Gamertag has been updated!'));
  });
});
