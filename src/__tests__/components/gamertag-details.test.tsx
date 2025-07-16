import React from 'react';
import { screen } from '@testing-library/react-native';
import { Image } from 'react-native';

// Constants
import { GamertagDetails } from '../../components/gamertag-details';
import { renderWithProviders } from '../../../.jest/store';

const mockTheme = {
  colors: {
    userZTagBorder: '#AAAAAA',
    userZTagName: '#BBBBBB',
    userZTagEmail: '#CCCCCC',
    paymentDetailsLoader: '#DDDDDD',
  },
};

describe('GamertagDetailsComponent', () => {
  const defaultProps = {
    bio: 'Hi there!',
    name: 'John Doe',
    theme: mockTheme,
    image: 'https://example.com/photo.jpg',
    username: 'johnny',
    isLoading: false,
  };

  it('renders user details if isLoading is false', () => {
    renderWithProviders(<GamertagDetails {...defaultProps} isLoading={false} />);

    // Should NOT see the loading spinner
    expect(screen.queryByTestId('activity-indicator')).toBeNull();

    // Should see user info
    expect(screen.getByText(defaultProps.username)).toBeTruthy();
    expect(screen.getByText(defaultProps.name)).toBeTruthy();
    expect(screen.getByText(defaultProps.bio)).toBeTruthy();
  });

  it('uses the user-provided image if given', () => {
    renderWithProviders(<GamertagDetails {...defaultProps} />);

    // Check the <Image /> source prop
    const imageInstance = screen.UNSAFE_getByType(Image);
    expect(imageInstance.props.source).toEqual({ uri: defaultProps.image });
  });

  it('applies the correct styles/colors from theme', () => {
    renderWithProviders(<GamertagDetails {...defaultProps} />);

    // For style-based checks, we usually trust style code,
    // but you can verify the color text style, border, etc.
    const nameText = screen.getByText(defaultProps.username);

    // The direct style is not always trivial to test, but we can ensure
    // it has the correct "color" property from the theme:
    expect(nameText.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ color: '#141414' })]));
  });
});
