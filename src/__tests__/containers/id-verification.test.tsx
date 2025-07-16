import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { setupStore } from '../../store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { IdVerificationBoxContainer } from '../../containers/id-verification';

// Constants
import { WEB_VIEW_ROUTE } from '../../constants/routes';
import { BITSTAMP_TYPE } from '../../constants/auth';
import {
  USER_VERIFICATION_STATUS_REJECTED,
  USER_VERIFICATION_STATUS_PROCESSING,
  USER_VERIFICATION_STATUS_APPROVED,
} from '../../constants/id-verification';
import { CONTACT_SUPPORT_LINK } from '../../constants/app-links';
// Router
import * as navigationServices from '../../router/navigation-service';

jest.setTimeout(30000);
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
describe('IdVerificationBoxContainer', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<IdVerificationBoxContainer isSectionTitleHidden={false} />);
    expect(getByText('Identity Verification')).toBeDefined();
    expect(
      getByText('Please verify your email address above before starting your ID Verification process.')
    ).toBeDefined();
  });
  it('renders with email verified', async () => {
    const store = setupStore({
      ...initialAppState,
      account: {
        data: {
          isEmailVerified: true,
        },
      },
    });
    const { getByText } = renderWithProviders(<IdVerificationBoxContainer isSectionTitleHidden={false} />, {
      store,
    });
    expect(
      getByText('Complete your ID Verification below to get full access and increase transaction limits.')
    ).toBeDefined();
  });
  it('renders with email verified and verified status', async () => {
    const store = setupStore({
      ...initialAppState,
      account: {
        data: {
          isEmailVerified: true,
        },
      },
      idVerification: {
        status: USER_VERIFICATION_STATUS_APPROVED,
        localIsProcessing: false,
      },
    });
    const { getByText } = renderWithProviders(<IdVerificationBoxContainer isSectionTitleHidden={false} />, {
      store,
    });
    expect(getByText('Your ID was successfully verified!')).toBeDefined();
    expect(getByText('Verified')).toBeDefined();
  });
  it('renders with rejected verified status', async () => {
    const store = setupStore({
      ...initialAppState,
      account: {
        data: {
          isEmailVerified: true,
        },
      },
      idVerification: {
        status: USER_VERIFICATION_STATUS_REJECTED,
        localIsProcessing: false,
      },
    });
    const { getByText } = renderWithProviders(<IdVerificationBoxContainer isSectionTitleHidden={false} />, {
      store,
    });
    expect(
      getByText('Complete your ID Verifcation below to get full access and increase transaction limits.')
    ).toBeDefined();
    expect(getByText('Rejected')).toBeDefined();
    expect(getByText('We were unable to verify your identity. Please contact support.')).toBeDefined();
    const contactSupportButton = getByText('contact support.');
    expect(contactSupportButton).toBeDefined();
    fireEvent.press(contactSupportButton);
    await waitFor(() =>
      expect(navigateSpy).toHaveBeenCalledWith(WEB_VIEW_ROUTE, {
        uri: CONTACT_SUPPORT_LINK,
      })
    );
  });
  it('renders pending state', async () => {
    const store = setupStore({
      ...initialAppState,
      account: {
        data: {
          isEmailVerified: true,
        },
      },
      idVerification: {
        status: USER_VERIFICATION_STATUS_PROCESSING,
        localIsProcessing: true,
      },
    });
    const { getByText } = renderWithProviders(<IdVerificationBoxContainer isSectionTitleHidden={false} />, {
      store,
    });
    expect(getByText('Pending')).toBeDefined();
  });
  it('renders Bitstamp type', async () => {
    const store = setupStore({
      ...initialAppState,
      account: {
        data: {
          isEmailVerified: true,
          oauthType: BITSTAMP_TYPE,
        },
      },
      idVerification: {
        status: USER_VERIFICATION_STATUS_REJECTED,
        localIsProcessing: true,
      },
    });
    const { getByText } = renderWithProviders(<IdVerificationBoxContainer isSectionTitleHidden={false} />, {
      store,
    });
    expect(getByText('Verified')).toBeDefined();
    expect(getByText('Identify verified through Bitstamp.')).toBeDefined();
  });
});
