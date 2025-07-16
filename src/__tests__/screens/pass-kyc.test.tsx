import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';

// Screens
import { PassKycScreen } from '../../screens/pass-kyc';

// Jest
import { renderWithProviders, initialAppState } from '../../../.jest/store';

// Utils
import * as navigationService from '../../router/navigation-service';

// Constants
import { VerificationState } from '../../constants/id-verification';
import { SUPPORT_MENU } from '../../constants/routes';

// Actions
import * as idVerificationActions from '../../actions/id-verification';

// Action mocks
jest.mock('../../actions/id-verification', () => ({
  fetchIdVerificationStatus: jest.fn(() => ({ type: 'FETCH_STATUS' })),
  getOnfidoToken: jest.fn(() => Promise.resolve('mock-token')),
  getOnfidoRunID: jest.fn(() => Promise.resolve('mock-run-id')),
  setLocalIsProcessing: jest.fn(),
}));

jest.mock('../../actions/user', () => ({
  fetchUser: jest.fn(() => ({ type: 'FETCH_USER' })),
}));

// Utility mocks
jest.mock('../../utils/toast', () => ({
  toastSuccess: jest.fn(),
  toastInfo: jest.fn(),
}));

jest.mock('../../router/navigation-service', () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
}));

jest.mock('@onfido/react-native-sdk', () => ({
  Onfido: {
    start: jest.fn(() => Promise.resolve()),
  },
}));

describe('PassKycScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders initial state correctly', async () => {
    // @ts-ignore
    const { getByText } = renderWithProviders(<PassKycScreen />);

    await waitFor(() => {
      expect(getByText('Verify your ID to use this feature')).toBeTruthy();
      expect(getByText(/You have basic access/)).toBeTruthy();
      expect(getByText('Verify ID now')).toBeTruthy();
    });
  });

  it('renders processing state correctly', async () => {
    const mockState = {
      ...initialAppState,
      idVerification: {
        status: VerificationState.Processing,
      },
    };
    // @ts-ignore
    const { getByText } = renderWithProviders(<PassKycScreen />, {
      preloadedState: mockState,
    });

    await waitFor(() => {
      expect(getByText('Your verification is in processing')).toBeTruthy();
      expect(getByText(/You will be notified via email/)).toBeTruthy();
      expect(getByText('Processing...')).toBeTruthy();
    });
  });

  it('renders approved state correctly', async () => {
    const mockState = {
      ...initialAppState,
      idVerification: {
        status: VerificationState.Approved,
      },
    };
    // @ts-ignore
    const { getByText } = renderWithProviders(<PassKycScreen />, {
      preloadedState: mockState,
    });

    await waitFor(() => {
      expect(getByText('Your verification has been approved!')).toBeTruthy();
      expect(getByText(/You can now use all of ZBD's cash out features/)).toBeTruthy();
      expect(getByText('Close')).toBeTruthy();
    });
  });

  it('renders rejected state correctly', async () => {
    const mockState = {
      ...initialAppState,
      idVerification: {
        status: VerificationState.Rejected,
      },
    };
    // @ts-ignore
    const { getByText } = renderWithProviders(<PassKycScreen />, {
      preloadedState: mockState,
    });

    await waitFor(() => {
      expect(getByText('Verification Failed')).toBeTruthy();
      expect(getByText(/We were unable to verify your identity/)).toBeTruthy();
      expect(getByText('Retry')).toBeTruthy();
    });
  });

  it('renders max tries state correctly', async () => {
    const mockState = {
      ...initialAppState,
      idVerification: {
        status: VerificationState.Rejected,
        hitMaxAttempts: true,
      },
    };

    const { getByText } = renderWithProviders(<PassKycScreen />, {
      preloadedState: mockState,
    });

    await waitFor(() => {
      expect(getByText('Verification Failed')).toBeTruthy();
      expect(getByText(/After multiple attempts, we were unable to verify your identity/)).toBeTruthy();
      expect(getByText('Contact Support')).toBeTruthy();
    });
  });

  it('navigates to support menu when support link is clicked', async () => {
    const mockState = {
      ...initialAppState,
      idVerification: {
        status: VerificationState.Processing,
      },
    };
    // @ts-ignore
    const { getByText } = renderWithProviders(<PassKycScreen />, {
      preloadedState: mockState,
    });

    const supportLink = getByText('contact support');
    fireEvent.press(supportLink);

    expect(navigationService.navigate).toHaveBeenCalledWith(SUPPORT_MENU);
  });

  describe('polling behavior', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('polls for status updates when in processing state', async () => {
      const mockState = {
        ...initialAppState,
        idVerification: {
          status: VerificationState.Processing,
        },
      };
      // @ts-ignore
      renderWithProviders(<PassKycScreen />, {
        preloadedState: mockState,
      });

      expect(idVerificationActions.fetchIdVerificationStatus).toHaveBeenCalledTimes(1);

      jest.clearAllMocks();
      jest.advanceTimersByTime(12000);

      expect(idVerificationActions.fetchIdVerificationStatus).toHaveBeenCalledTimes(1);
    });

    it('stops polling when verification is complete', async () => {
      const mockState = {
        ...initialAppState,
        idVerification: {
          status: VerificationState.Approved,
        },
      };
      // @ts-ignore
      renderWithProviders(<PassKycScreen />, {
        preloadedState: mockState,
      });

      expect(idVerificationActions.fetchIdVerificationStatus).toHaveBeenCalledTimes(1);

      jest.clearAllMocks();
      jest.advanceTimersByTime(5000);

      expect(idVerificationActions.fetchIdVerificationStatus).not.toHaveBeenCalled();
    });
  });
});
