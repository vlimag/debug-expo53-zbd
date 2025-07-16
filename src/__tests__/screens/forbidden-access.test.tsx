import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';

// Screens
import { ForbiddenAccessScreen } from '../../screens/forbidden-access';

// Jest
import { renderWithProviders } from '../../../.jest/store';

// Services
import * as unleashService from '../../services/unleash';

// Actions
import * as fetchWalletAction from '../../actions/fetch-wallet';

// Utils
import * as refreshAppDataUtil from '../../utils/refresh-app-data';
import * as toastUtil from '../../utils/toast';
import * as navigationService from '../../router/navigation-service';

// Constants
import { UNLEASH_MAINTENANCE_MODE } from '../../constants/unleash';
import { WEB_VIEW_ROUTE } from '../../constants/routes';

jest.mock('../../services/unleash');
jest.mock('../../router/navigation-service');
jest.mock('../../actions/fetch-wallet');
jest.mock('../../utils/refresh-app-data');
jest.mock('../../utils/toast');
jest.mock('../../utils/vibrate', () => ({
  vibrate: jest.fn(),
}));

describe('ForbiddenAccessScreen', () => {
  const mockRoute = {
    params: {
      data: {
        title: 'Test Title',
        desc: 'Test Description',
        bottom: {
          desc: 'Learn More',
          uri: 'https://example.com',
        },
      },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with provided data', () => {
    const { getByText } = renderWithProviders(<ForbiddenAccessScreen route={mockRoute} />);

    expect(getByText('Test Title')).toBeTruthy();
    expect(getByText('Test Description')).toBeTruthy();
    expect(getByText('Learn More')).toBeTruthy();
  });

  it('renders default title and description when not provided', () => {
    const emptyRoute = { params: { data: {} } };
    const { getByText } = renderWithProviders(<ForbiddenAccessScreen route={emptyRoute} />);

    expect(getByText('Region / Country\nNot Avaialble')).toBeTruthy();
    expect(
      getByText('We are always working to bring our services to more places around the world, so please be patient!')
    ).toBeTruthy();
  });

  it('handles "Try Again" button press when maintenance mode is still enabled', async () => {
    const { getByText } = renderWithProviders(<ForbiddenAccessScreen route={mockRoute} />);
    (unleashService.isToggleEnabled as jest.Mock).mockResolvedValue(true);

    fireEvent.press(getByText('Try Again!'));

    await waitFor(() => {
      expect(unleashService.isToggleEnabled).toHaveBeenCalledWith(UNLEASH_MAINTENANCE_MODE);
      expect(toastUtil.toastInfo).toHaveBeenCalledWith(
        'App is still down for routine maintenance.\nPlease try again later.'
      );
    });
  });

  it('handles "Try Again" button press when maintenance mode is disabled', async () => {
    const { getByText } = renderWithProviders(<ForbiddenAccessScreen route={mockRoute} />);
    (unleashService.isToggleEnabled as jest.Mock).mockResolvedValue(false);
    (fetchWalletAction.fetchWallet as jest.Mock).mockReturnValue(() => Promise.resolve());

    fireEvent.press(getByText('Try Again!'));

    await waitFor(() => {
      expect(unleashService.isToggleEnabled).toHaveBeenCalledWith(UNLEASH_MAINTENANCE_MODE);
      expect(fetchWalletAction.fetchWallet).toHaveBeenCalled();
      expect(refreshAppDataUtil.refreshAppData).toHaveBeenCalled();
      expect(navigationService.goBack).toHaveBeenCalled();
    });
  });

  it('navigates to WebView when bottom link is pressed', () => {
    const { getByText } = renderWithProviders(<ForbiddenAccessScreen route={mockRoute} />);

    fireEvent.press(getByText('Learn More'));

    expect(navigationService.navigate).toHaveBeenCalledWith(WEB_VIEW_ROUTE, {
      uri: mockRoute.params.data.bottom.uri,
    });
  });
});
