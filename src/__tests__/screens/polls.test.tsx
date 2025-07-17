// Required imports
import * as React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Test utils
import { waitFor } from '../../../.jest/wait-for-override';
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { setupStore } from '../../store';

// Services
import * as API from '../../services/api';

// Screen
import { PollScreen } from '../../screens/poll';

// Hooks
import * as PollStreak from '../../hooks/earn-screen/usePollStreak';
import { mockSuccessResponse } from '../../../.jest/mock-utils';

// Constants
import { POLLS_WATCH_VIDEO_BUTTON } from '../../constants/tests';

// Types
import { RootState } from '../../types/redux';

// Utils
const analytics = require('../../utils/analytics');

const usePoolStreakHookData = { isLoading: false, streakCount: 0, error: undefined, refetch: () => {} };

const usePollStreakSpy = jest.spyOn(PollStreak, 'usePollStreak').mockImplementation(() => ({
  ...usePoolStreakHookData,
}));

// fix type issue in jest
jest.mock('react-native-applovin-max', () => ({
  RewardedAd: {
    addAdLoadedEventListener: jest.fn(),
    addAdLoadFailedEventListener: jest.fn(),
    addAdFailedToDisplayEventListener: jest.fn(),
    addAdHiddenEventListener: jest.fn(),
    addAdReceivedRewardEventListener: jest.fn(),
  },
}));

jest.mock('../../constants/is-platform.ts', () => ({
  isAndroid: true,
  isIOS: false,
}));

jest.spyOn(API, 'postPoll').mockImplementation(() => mockSuccessResponse({ data: { amount: 1000 } }));
jest.spyOn(API, 'getPollResults').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      results: {
        A: { count: 1, value: '1' },
        B: { count: 0, value: '2' },
        C: { count: 0, value: '3' },
        D: { count: 0, value: '4' },
      },
      results_count: 1,
      trivia_correct_answer: 1,
      user_result: null,
    },
  })
);
jest.spyOn(API, 'getPollStatus').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      canClaim: false,
      id: '1',
      zbd_user_id: '123',
      poll_question_id: '1',
      answer_choice: 'a',
      submitted_at: '',
      claimed: false,
      amount: 1000,
    },
  })
);

jest.setTimeout(30000);

jest.mock('../../actions/mixpanel-specifics');
jest.mock('expo-video', () => ({
  VideoView: 'VideoView',
}));

jest.spyOn(analytics, 'getAdId').mockImplementation(() => 1);

const initialState: RootState = {
  ...initialAppState,
  account: {
    ...initialAppState.account,
    data: { isEmailVerified: true },
  },
  applovin: {
    payoutAmount: 10,
    countryAllowed: true,
    payoutsToday: 0,
    payoutsTodayToIp: 0,
    allowanceIsFetching: false,
    appLovinCountry: 'US',
  },
  polls: {
    todaysPoll: {
      id: 1,
      question: 'Test question',
      answer_choice_a: 'Option A',
      answer_choice_b: 'Option B',
      answer_choice_c: 'Option C',
      answer_choice_d: 'Option D',
    },
    results: {
      results: {
        A: {
          count: 10,
        },
        B: {
          count: 20,
        },
        C: {
          count: 30,
        },
        D: {
          count: 40,
        },
      },
      results_count: 100,
    },
    statuses: {
      1: {
        status: false,
      },
    },
    config: {
      payout_amount: 1000,
      unit: 'Satoshis',
    },
  },
};

let store = setupStore(initialState);

describe('PollScreen Tests', () => {
  test('Component renders', async () => {
    const { getByText } = renderWithProviders(<PollScreen />, { store });

    // Test if screen renders by checking for the poll question
    const questionElement = await waitFor(() => getByText('Test question'), {});
    expect(questionElement).toBeDefined();
  });
  test('Can select an answer', async () => {
    const { getByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });

    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();
    fireEvent.press(optionA);
  });
  test('Submit button is present and pressable', async () => {
    const { getByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });
    const submitButton = await waitFor(() => getByText('Submit'));
    expect(submitButton).toBeDefined();
    fireEvent.press(submitButton);
  });

  test('Shows claim view completed for day 1', async () => {
    const { getByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });

    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();

    fireEvent.press(optionA);

    const submitButton = await waitFor(() => getByText('Submit'));

    expect(submitButton).toBeDefined();

    fireEvent.press(submitButton);

    await waitFor(() => expect(getByText('Day 1 complete!')).toBeDefined());
  });

  test('Shows claim view completed for day 1 - with no option to claim but can watch video', async () => {
    store = setupStore({
      ...initialState,
      applovin: {
        ...initialAppState.applovin,
        countryAllowed: true,
        payoutsToday: 0,
        payoutsTodayToIp: 0,
        payoutAmount: 10,
        appLovinCountry: 'US',
      },
    });
    const { getByText, getByTestId, queryByText } = renderWithProviders(<PollScreen />, {
      preloadedState: initialState,
      store,
    });

    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();

    fireEvent.press(optionA);

    const submitButton = await waitFor(() => getByText('Submit'));

    expect(submitButton).toBeDefined();

    fireEvent.press(submitButton);

    await waitFor(() => expect(getByText('Day 1 complete!')).toBeDefined());
    await waitFor(() => expect(queryByText('Claim!')).toBeNull());
    await waitFor(() => expect(getByTestId(POLLS_WATCH_VIDEO_BUTTON)).toBeDefined());
  });

  test('Shows claim view completed for day 2 - with no option to claim but can watch video', async () => {
    store = setupStore({
      ...initialState,
      applovin: {
        ...initialAppState.applovin,
        countryAllowed: true,
        payoutsToday: 0,
        payoutsTodayToIp: 0,
        payoutAmount: 10,
        appLovinCountry: 'US',
      },
    });
    usePollStreakSpy.mockImplementation(() => ({
      ...usePoolStreakHookData,
      streakCount: 1,
    }));
    const { getByText, getByTestId, queryByText } = renderWithProviders(<PollScreen />, {
      preloadedState: initialState,
      store,
    });

    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();

    fireEvent.press(optionA);

    const submitButton = await waitFor(() => getByText('Submit'));

    expect(submitButton).toBeDefined();

    fireEvent.press(submitButton);

    await waitFor(() => expect(getByText('Day 2 complete!')).toBeDefined());
    await waitFor(() => expect(queryByText('Claim!')).toBeNull());
    await waitFor(() => expect(getByTestId(POLLS_WATCH_VIDEO_BUTTON)).toBeDefined());
  });

  test('Shows claim view completed for day 2', async () => {
    store = setupStore(initialState);

    usePollStreakSpy.mockImplementation(() => ({
      ...usePoolStreakHookData,
      streakCount: 1,
    }));
    const { getByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });
    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();

    fireEvent.press(optionA);

    const submitButton = await waitFor(() => getByText('Submit'));

    expect(submitButton).toBeDefined();

    fireEvent.press(submitButton);

    await waitFor(() => expect(getByText('Day 2 complete!')).toBeDefined());
  });

  test('Shows claim view completed for day 3 - user can claim', async () => {
    store = setupStore(initialState);
    usePollStreakSpy.mockImplementation(() => ({
      ...usePoolStreakHookData,
      streakCount: 2,
    }));
    const { getByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });
    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();

    fireEvent.press(optionA);

    const submitButton = await waitFor(() => getByText('Submit'));

    expect(submitButton).toBeDefined();

    fireEvent.press(submitButton);

    await waitFor(async () => expect(getByText('3 day streak!')).toBeDefined());
    await waitFor(async () => expect(getByText('Claim!')).toBeDefined());
  });

  test('Shows claim view completed for day 4 (and further) - user can claim', async () => {
    store = setupStore(initialState);
    usePollStreakSpy.mockImplementation(() => ({
      ...usePoolStreakHookData,
      streakCount: 3,
    }));
    const { getByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });
    const optionA = await waitFor(() => getByText('Option A'));
    expect(optionA).toBeDefined();

    fireEvent.press(optionA);

    const submitButton = await waitFor(() => getByText('Submit'));

    expect(submitButton).toBeDefined();

    fireEvent.press(submitButton);

    await waitFor(async () => expect(getByText('4 day streak!')).toBeDefined());
    await waitFor(async () => expect(getByText('Claim!')).toBeDefined());
  });

  test('Does not allow to claim unclaimed sats', async () => {
    usePollStreakSpy.mockImplementation(() => ({
      ...usePoolStreakHookData,
      streakCount: 2,
    }));

    const { getByText, queryByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });

    await waitFor(async () => expect(getByText('Day 2 complete!')).toBeDefined());
    expect(queryByText('You earned')).toBeNull();
  });

  test('Allows to claim unclaimed sats', async () => {
    usePollStreakSpy.mockImplementation(() => ({
      ...usePoolStreakHookData,
      streakCount: 3,
    }));
    const { queryByText } = renderWithProviders(<PollScreen />, { preloadedState: initialState, store });

    expect(queryByText('You earned')).toBeDefined();
    expect(queryByText('Claim your stats')).toBeDefined();
  });
});
