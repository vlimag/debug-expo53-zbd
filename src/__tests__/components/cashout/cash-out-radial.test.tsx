import React from 'react';
import { act } from '@testing-library/react-native';

// Components
import { CashOutRadial } from '../../../components/cash-out/cash-out-radial';

// Constants
import { MIN_REQUIRED } from '../../../constants/cash-out';
import { CASHOUT_CIRCLE_SLIDER_TEST_ID, CASHOUT_RADIAL_WRAPPER_TEST_ID } from '../../../constants/tests';

// Mock Utils
import { waitFor } from '../../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../../.jest/store';

describe('CashOutRadial', () => {
  const defaultProps = {
    balance: 1000,
    value: 500,
    setValue: jest.fn(),
    selectedValueFiat: '10.00',
    setSelectedValue: jest.fn(),
    theme: {
      colors: {
        textPrimary: '#000000',
        cashOutNeutral2: '#888888',
      },
    },
  };

  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<CashOutRadial {...defaultProps} />);

    expect(getByText('WITHDRAW')).toBeTruthy();
    expect(getByText('Move slider to choose amount')).toBeTruthy();
  });

  it('hides CircleSlider when balance is less than MIN_REQUIRED', async () => {
    const props = { ...defaultProps, balance: MIN_REQUIRED - 100 };
    const { getByTestId, getByText } = renderWithProviders(<CashOutRadial {...props} />);

    const view = getByTestId(CASHOUT_RADIAL_WRAPPER_TEST_ID);

    expect(view).toBeDefined();
    const mockEvent = {
      nativeEvent: {
        layout: {
          width: 100,
          height: 700,
          x: 0,
          y: 0,
        },
      },
    };

    act(() => view.props.onLayout(mockEvent));

    await waitFor(() => expect(getByText('Minimum Withdraw amount:')).toBeDefined());
  });

  it('show CircleSlider when balance is more than MIN_REQUIRED', async () => {
    const props = { ...defaultProps, balance: MIN_REQUIRED + 200 };
    const { getByTestId, getByText } = renderWithProviders(<CashOutRadial {...props} />);

    const view = getByTestId(CASHOUT_RADIAL_WRAPPER_TEST_ID);

    expect(view).toBeDefined();
    const mockEvent = {
      nativeEvent: {
        layout: {
          width: 100,
          height: 700,
          x: 0,
          y: 0,
        },
      },
    };

    act(() => view.props.onLayout(mockEvent));

    const panHandler = getByTestId(CASHOUT_CIRCLE_SLIDER_TEST_ID);
    expect(panHandler).toBeDefined();

    act(() =>
      panHandler.props.onResponderMove({
        touchHistory: {
          indexOfSingleActiveTouch: 1,
          mostRecentTimeStamp: 411733262.676947,
          numberActiveTouches: 1,
          touchBank: [
            undefined,
            {
              currentPageX: 10000,
              currentPageY: 124,
              currentTimeStamp: 411733262.676947,
              previousPageX: 192,
              previousPageY: 324,
              previousTimeStamp: 411733234.333552,
              startPageX: 202.666656494062,
              startPageY: 647.6666564941406,
              startTimeStamp: 411731079.78750896,
              touchActive: true,
            },
          ],
        },
      })
    );

    act(() => panHandler.props.onResponderRelease({}));

    // 7 sats
    await waitFor(() => expect(getByText('7')).toBeDefined());
  });
});
