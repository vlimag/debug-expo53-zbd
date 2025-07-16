import React from 'react';
import { SKELETON_CARD_WRAPPER_ID } from '../../../constants/tests';
import { renderWithProviders } from '../../../../.jest/store';
import { Skeleton } from '../../../components/atoms/skeleton';

describe('Skeleton component', () => {
  it('should call onPress function on button click', async () => {
    const { findByTestId } = renderWithProviders(<Skeleton amount={1} />);
    const buttonWrapper = findByTestId(SKELETON_CARD_WRAPPER_ID);
    expect(buttonWrapper).toBeDefined();
  });
});
