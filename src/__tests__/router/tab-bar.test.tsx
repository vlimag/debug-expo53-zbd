import * as React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { waitFor } from '../../../.jest/wait-for-override';

// Constants
import { BOTTOM_TAB_NAVIGATION_ID } from '../../constants/tests';
// Screens
import { CustomTabBar } from '../../router/tab-bar';

jest.useFakeTimers();
jest.setTimeout(30000);
const navigation = {
  navigate: jest.fn(),
  emit: () => ({}),
};
const component = (
  <CustomTabBar
    navigation={navigation}
    descriptors={{
      1: {
        options: {},
      },
      2: {
        options: {},
      },
      3: {
        options: {},
      },
      4: {
        options: {},
      },
    }}
    state={{
      routes: [
        {
          name: 'route1',
          key: 1,
        },
        {
          name: 'route2',
          key: 2,
        },
        {
          name: 'route3',
          key: 3,
        },
        {
          name: 'route4',
          key: 4,
        },
      ],
    }}
  />
);
describe('Bottom Tab Tests', () => {
  test('Component renders', async () => {
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(BOTTOM_TAB_NAVIGATION_ID);
    expect(wrapperView).toBeDefined();
  });
  test('Tabs are clickable', async () => {
    const { findByTestId } = renderWithProviders(component);
    // Buttons are clickable / editable and call expected actions
    const tab1 = await findByTestId('tab-item-1');
    expect(tab1).toBeDefined();
    fireEvent.press(tab1);
    const tab2 = await findByTestId('tab-item-2');
    expect(tab2).toBeDefined();
    fireEvent.press(tab2);
    const tab3 = await findByTestId('tab-item-3');
    expect(tab3).toBeDefined();
    fireEvent.press(tab3);
    const tab4 = await findByTestId('tab-item-4');
    expect(tab4).toBeDefined();
    fireEvent.press(tab4);
    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledTimes(4));
  });
});
