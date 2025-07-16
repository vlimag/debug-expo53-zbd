import * as React from 'react';
import { fireEvent } from '@testing-library/react-native';
import Intercom, { Space } from '@intercom/intercom-react-native';

// Components
import { StatementsScreen } from '../../screens';

// Constants
import { STATEMENTS_SCREEN_WRAPPER } from '../../constants/tests';

// Utils
import { renderWithProviders } from '../../../.jest/store';

// Actions
import { fetchStatements } from '../../actions/compliance';

// Mocks
jest.mock('../../router/navigation-service', () => ({
  goBack: jest.fn(),
  navigate: jest.fn(),
}));

jest.mock('../../actions/compliance', () => ({
  fetchStatements: jest.fn(() => ({ type: 'FETCH_STATEMENTS' })),
}));

jest.mock('@intercom/intercom-react-native', () => ({
  presentSpace: jest.fn(),
  Space: {
    home: 'home',
  },
}));

jest.mock('../../hooks/useAndroidBackButton', () => ({
  useAndroidBackButton: jest.fn(),
}));

const mockDispatch = jest.fn();
jest.mock('../../hooks/redux', () => ({
  useAppDispatch: () => mockDispatch,
}));

describe('Statements Screen', () => {
  const mockStatements = [
    { id: '1', date: '2024-01-01', link: 'https://example.com/statement1' },
    { id: '2', date: '2024-02-01', link: 'https://example.com/statement2' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders component correctly', async () => {
    const { findByTestId } = renderWithProviders(<StatementsScreen />);
    const wrapperView = await findByTestId(STATEMENTS_SCREEN_WRAPPER);
    expect(wrapperView).toBeDefined();
  });

  it('fetches statements on mount if none exist', () => {
    renderWithProviders(<StatementsScreen />, {
      preloadedState: {
        compliance: {
          statements: undefined,
          isFetchingStatements: false,
        },
      },
    });

    expect(mockDispatch).toHaveBeenCalledWith(fetchStatements());
  });

  it('fetch statements if they already exist', () => {
    renderWithProviders(<StatementsScreen />, {
      preloadedState: {
        compliance: {
          statements: mockStatements,
          isFetchingStatements: false,
        },
      },
    });

    expect(mockDispatch).toHaveBeenCalled();
  });

  it('displays statements list when data is available', () => {
    const { getByText } = renderWithProviders(<StatementsScreen />, {
      preloadedState: {
        compliance: {
          statements: mockStatements,
          isFetchingStatements: false,
        },
      },
    });

    expect(getByText('January 2024')).toBeDefined();
    expect(getByText('February 2024')).toBeDefined();
  });

  it('opens Intercom when request statement button is pressed', () => {
    const { getByText } = renderWithProviders(<StatementsScreen />);

    const requestButton = getByText('Request current statement');
    fireEvent.press(requestButton);

    expect(Intercom.presentSpace).toHaveBeenCalledWith(Space.home);
  });
});
