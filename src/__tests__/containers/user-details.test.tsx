import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { UserDetailsContainer } from '../../containers/user-details';

// Constants
import { PAYMENTS_ROUTE } from '../../constants/routes';
// API
import * as API from '../../services/api';
import * as PublicAPI from '../../services/public-api';

jest.setTimeout(30000);
const mockNavigate = jest.fn(() => {});
const navigation = {
  navigate: mockNavigate,
};
const gamerTag = {
  username: 'abc',
  publicBio: 'In progress',
};
jest.spyOn(PublicAPI, 'getUserByGamertag').mockImplementation(() =>
  mockSuccessResponse({
    data: [gamerTag],
    success: true,
    message: 'Success',
  })
);
jest.spyOn(API, 'getOneUserByGamerTagExact').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      id: '1232',
      userWalletId: '123',
      name: 'cris',
    },
  })
);
describe('UserDetailsContainer', () => {
  it('renders without crashing', async () => {
    const { getByText, getAllByText } = renderWithProviders(
      <UserDetailsContainer
        route={{
          params: {
            data: {
              username: 'my username',
              userId: '123',
            },
          },
        }}
      />
    );
    await waitFor(() => expect(getByText(gamerTag.publicBio)).toBeDefined());
    expect(getAllByText(gamerTag.username).length).toBe(2);
    expect(getByText(`zbd.gg/${gamerTag.username}`)).toBeDefined();
    expect(getByText('Request')).toBeDefined();
    expect(getByText('Pay')).toBeDefined();
  });
  it('navigates to Payments route on Pay clicked', async () => {
    const { getByText } = renderWithProviders(
      <UserDetailsContainer
        navigation={navigation}
        route={{
          params: {
            data: {
              username: 'my username',
              userId: '123',
            },
          },
        }}
      />
    );
    await waitFor(() => expect(getByText(gamerTag.publicBio)).toBeDefined());
    const button = getByText('Pay');
    expect(button).toBeDefined();
    fireEvent.press(button);
    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith(PAYMENTS_ROUTE));
  });
  it('navigates to Payments route on Request clicked', async () => {
    const { getByText } = renderWithProviders(
      <UserDetailsContainer
        navigation={navigation}
        route={{
          params: {
            data: {
              username: 'my username',
              userId: '123',
            },
          },
        }}
      />
    );
    await waitFor(() => expect(getByText(gamerTag.publicBio)).toBeDefined());
    const button = getByText('Request');
    expect(button).toBeDefined();
    fireEvent.press(button);
    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith(PAYMENTS_ROUTE));
  });
});
