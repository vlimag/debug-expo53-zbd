import React from 'react';
import { render } from '@testing-library/react-native';

// Components
import GradientPath from '../../../components/cash-out/svg-gradient-path';

// Constants
import { CASHOUT_SVG_GRADIENT_PATH_TEST_ID } from '../../../constants/tests';

describe('SvgGradientPath', () => {
  const defaultProps = {
    d: 'M10 10 H 90 V 90 H 10 L 10 10',
    colors: ['#ff0000', '#00ff00', '#0000ff'],
    strokeWidth: 5,
    startingCircleColor: '#ffffff',
    precision: 0.1,
    roundedCorners: true,
    percent: 0.5,
  };

  it('renders correctly', () => {
    const { getByTestId } = render(<GradientPath {...defaultProps} />);
    expect(getByTestId(CASHOUT_SVG_GRADIENT_PATH_TEST_ID)).toBeDefined();
  });
});
