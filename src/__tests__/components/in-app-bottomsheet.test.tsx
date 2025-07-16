/* eslint-env jest */
import React from 'react';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import { View } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { render } from '@testing-library/react-native';
import { InAppBottomSheetComponent } from '../../components/in-app-bottom-sheet';
import { IN_APP_BOTTOMSHEET_WRAPPER_ID } from '../../constants/tests';

jest.setTimeout(30000);
const mockStore = configureMockStore();
const store = mockStore({
  inAppBottomSheet: {
    component: () => <View />,
  },
  theme: {
    colors: {
      neutralText: 'black',
      nostrPupleCircleBg: 'purple',
      nostrPurpleCircleColor: 'white',
      nostrZBDLabelColor: 'grey',
      nostrNoteNipText: 'blue',
      background4: 'lightgrey',
      textPrimary: 'white',
    },
  },
});
describe('In-app-bottomsheet Component', () => {
  test('Component renders fine', () => {
    const component = (
      <Provider store={store}>
        <ThemeProvider theme={store.getState().theme}>
          <InAppBottomSheetComponent />
        </ThemeProvider>
      </Provider>
    );
    const { getByTestId } = render(component);
    const wrapper = getByTestId(IN_APP_BOTTOMSHEET_WRAPPER_ID);
    expect(wrapper).toBeDefined();
  });
});
