import React from 'react';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { PLATFORM_IOS } from '../../../constants/platform';
import { TopPadding } from '../../../components/atoms/top-padding';
import { renderWithProviders as render } from '../../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('TopPadding component', () => {
  it('should render the correct height based on the platform', () => {
    const { getByTestId } = render(<TopPadding testID="top-padding" />);
    const topPadding = getByTestId('top-padding');
    const expectedHeight = 70 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight - 20 : 0);
    const styleArray = Array.isArray(topPadding.props.style) ? topPadding.props.style : [topPadding.props.style];
    const style = styleArray.find((prop) => prop && prop.height);
    expect(style.height).toEqual(expectedHeight);
  });
});
