import React from 'react';
import { act } from '@testing-library/react-native';

// Components
import { TimeLeftCard } from '../../../components/time-left-card';

// Mock Utils
import { renderWithProviders } from '../../../../.jest/store';

// Store
import { store } from '../../../store';

// Constants
import { TIME_LEFT_CARD_ID } from '../../../constants/tests';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.View = ({ children, ...props }) => <div {...props}>{children}</div>;
  return Reanimated;
});

describe('TimeLeftCard', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders correctly with future end date', async () => {
    const futureDate = new Date(Date.now() + 60000);
    const { getByText, getByTestId } = renderWithProviders(<TimeLeftCard endDate={futureDate} />, { store });

    const view = getByTestId(TIME_LEFT_CARD_ID);

    const mockEvent = {
      nativeEvent: {
        layout: {
          width: 100,
          height: 200,
          x: 0,
          y: 0,
        },
      },
      target: {
        measure: (cb: any) => {
          cb(0, 0, 200, 400, 10, 10);
        },
      },
    };

    view.props.onLayout(mockEvent);

    expect(getByText('60 seconds left')).toBeTruthy();

    // Advance timers by 1 second
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByText('59 seconds left')).toBeTruthy();
  });

  it('renders correctly with past end date', () => {
    const pastDate = new Date(Date.now() - 60000);
    const { getByText } = renderWithProviders(<TimeLeftCard endDate={pastDate} />);

    expect(getByText("Time's up!")).toBeTruthy();
  });

  it('updates countdown correctly', () => {
    const futureDate = new Date(Date.now() + 30000);
    const { getByText } = renderWithProviders(<TimeLeftCard endDate={futureDate} />);

    expect(getByText('30 seconds left')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(10000);
    });

    expect(getByText('20 seconds left')).toBeTruthy();
  });

  it('calls onFinish when time ends', () => {
    const onFinishMock = jest.fn();
    const futureDate = new Date(Date.now() + 1000);
    renderWithProviders(<TimeLeftCard endDate={futureDate} onFinish={onFinishMock} animateOut={false} />);

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(onFinishMock).toHaveBeenCalled();
  });
});
