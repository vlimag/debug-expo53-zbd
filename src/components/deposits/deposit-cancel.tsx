/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';

// Utils
import { navigate } from '../../router/navigation-service';

// Constants
import { typo } from '../../theme';
import { HOME_ROUTE } from '../../constants/routes';

const CancelLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const CancelFlow = () => (
  <TouchableOpacity onPress={() => navigate(HOME_ROUTE)}>
    <CancelLabel>Cancel</CancelLabel>
  </TouchableOpacity>
);
