import React from 'react';
// Test utils
import { initialAppState, renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { ZBDPoweredGames } from '../../screens/all-games';

// Constants
import { GAMING_BTN_TOP_GAMES } from '../../constants/tests';
// API
import * as API from '../../services/api';
import { setupStore } from '../../store';

jest.setTimeout(30000);
const game = {
  country: {
    label: 'All',
  },
  image: {
    url: '',
  },
  title: 'good game',
};
const store = setupStore({ ...initialAppState, games: { ...initialAppState.games, all: [game] } });
jest.spyOn(API, 'getHubDBTable').mockImplementation(() =>
  mockSuccessResponse({
    data: [game],
    success: true,
  })
);
describe('ZBDPoweredGames', () => {
  it('renders without crashing', async () => {
    const { getByText, getByTestId } = renderWithProviders(<ZBDPoweredGames />, {
      store,
    });
    await waitFor(() => expect(getByTestId(GAMING_BTN_TOP_GAMES)).toBeDefined());
    await waitFor(() => expect(getByText(game.title)).toBeDefined());
  });
});
