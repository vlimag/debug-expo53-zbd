import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Components
import { ChangeLNAddr } from '../../../components/cash-out/change-ln-addr';

// Services
import * as LNUrl from '../../../services/lnurl';

// Mock Utils
import { mockErrorResponse, mockSuccessResponse } from '../../../../.jest/mock-utils';
import { waitFor } from '../../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../../.jest/store';

const apiSpyQueryLightningAddress = jest.spyOn(LNUrl, 'queryLightningAddress');

describe('ChangeLNAddr', () => {
  const defaultProps = {
    title: 'Change Lightning Address',
    addr: 'test@domain.com',
    domain: 'domain.com',
    addrId: 'random',
    actionLabel: 'Update',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<ChangeLNAddr {...defaultProps} />);
    expect(getByText('Change Lightning Address')).toBeTruthy();
    expect(getByText('Update')).toBeTruthy();
  });

  it('displays success message when valid LN address', async () => {
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeLNAddr {...defaultProps} />);
    apiSpyQueryLightningAddress.mockImplementation(() =>
      // @ts-expect-error 2322
      mockSuccessResponse({ domain: 'random', address: 'random', username: 'random', decodedMetadata: '', image: '' })
    );
    const input = getByPlaceholderText('Lightning Address');
    fireEvent.changeText(input, 'test address');
    await waitFor(() => {
      expect(getByText('Lightning Address valid')).toBeDefined();
    });
  });

  it('displays error message when address not available', async () => {
    const { getByText, getByPlaceholderText } = renderWithProviders(<ChangeLNAddr {...defaultProps} />);
    // @ts-expect-error 2322
    apiSpyQueryLightningAddress.mockImplementation(() => mockErrorResponse());
    const input = getByPlaceholderText('Lightning Address');
    fireEvent.changeText(input, 'test address');
    const button = getByText('Update');
    fireEvent.press(button);
    await waitFor(() => {
      expect(getByText('Address not found')).toBeDefined();
    });
  });

  it('removes spaces from inputted address', async () => {
    const { getByPlaceholderText } = renderWithProviders(<ChangeLNAddr {...defaultProps} />);
    const input = getByPlaceholderText('Lightning Address');
    fireEvent.changeText(input, 'test    address');
    expect(input.props.value).toEqual('testaddress');
  });
});
