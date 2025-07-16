/* eslint-env jest */
import React from 'react';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import { ThemeProvider } from 'styled-components/native';
import { render, fireEvent } from '@testing-library/react-native';
import { StatementAccept } from '../../components/atoms/statement-accept';
// Test utils
import { waitFor } from '../../../.jest/wait-for-override';

jest.setTimeout(30000);
const mockStore = configureMockStore();
const store = mockStore({
  theme: {
    colors: {},
  },
});
describe('Test StatementAccept Component', () => {
  test('StatementAccept rendering and interaction', async () => {
    const onChangeMock = jest.fn();
    const children = 'Test child text';
    const age = '18';
    const component = (
      <Provider store={store}>
        <ThemeProvider theme={store.getState().theme}>
          <StatementAccept onChange={onChangeMock} age={age} hasLightMode={true}>
            {children}
          </StatementAccept>
        </ThemeProvider>
      </Provider>
    );
    const { getByText, getByTestId } = render(component);
    // Test child rendering
    const childLabel = getByText(children);
    expect(childLabel).toBeDefined();
    // Test checkbox interaction
    const checkbox = getByTestId('statement-accept-checkbox');
    fireEvent(checkbox, 'onValueChange', true);
    await waitFor(() => expect(onChangeMock).toHaveBeenCalledWith(true));
  });
});
