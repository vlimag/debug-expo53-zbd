import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Components
import { LocationBox } from '../../components/location-box';

// Services
import { getHubDBTable } from '../../services/api';

// Utils
import { getCountryIp } from '../../utils/location';

// Services
import { navigate } from '../../router/navigation-service';

// Hooks
import { usePreferences } from '../../hooks/query/usePreferences';

// Constants
import { LOCATION_BOX_ACTIVITY_INDICATOR_TEST_ID } from '../../constants/tests';

// Mock Utils
import { waitFor } from '../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../.jest/store';

jest.mock('../../services/api');
jest.mock('../../utils/location');
jest.mock('../../router/navigation-service');
jest.mock('../../hooks/query/usePreferences');

describe('LocationBox', () => {
  const mockCountries = [
    { iso_alpha_2_code: 'US', zbd_country_name: 'United States', flag_image: { url: 'us-flag.png' } },
    { iso_alpha_2_code: 'CA', zbd_country_name: 'Canada', flag_image: { url: 'ca-flag.png' } },
  ];
  afterEach(() => {
    jest.useRealTimers();
  });
  beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] }).setSystemTime(new Date('2024-01-01'));
    jest.clearAllMocks();
    jest.clearAllMocks();
    (getHubDBTable as jest.Mock).mockResolvedValue({ data: { data: mockCountries } });
    (getCountryIp as jest.Mock).mockResolvedValue('US');
    (usePreferences as jest.Mock).mockReturnValue({ preferences: { country: 'US' } });
  });

  it('renders without crashing', async () => {
    const { getByTestId } = renderWithProviders(<LocationBox />);
    expect(getByTestId(LOCATION_BOX_ACTIVITY_INDICATOR_TEST_ID)).toBeTruthy();
  });

  it('renders location information when data is loaded', async () => {
    const { getByText } = renderWithProviders(<LocationBox />);
    await waitFor(() => expect(getByText('United States')).toBeTruthy());
    await waitFor(() => expect(getByText('Edit your Location →')).toBeTruthy());
  });

  it('uses current location when useCurrentLocation is true and no preference is set', async () => {
    (usePreferences as jest.Mock).mockReturnValue({ preferences: { country: null } });
    renderWithProviders(<LocationBox useCurrentLocation />);
    await waitFor(() => expect(getCountryIp).toHaveBeenCalled());
  });

  it('navigates to GEOLIST_ROUTE when Edit Location is pressed', async () => {
    const { getByText } = renderWithProviders(<LocationBox />);
    await waitFor(() => getByText('Edit your Location →'));

    fireEvent.press(getByText('Edit your Location →'));

    expect(navigate).toHaveBeenCalledWith('GEOLIST_ROUTE', {
      countries: mockCountries,
      myLocation: expect.objectContaining({ iso_alpha_2_code: 'US' }),
    });
  });
});
