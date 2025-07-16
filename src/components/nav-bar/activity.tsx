/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo, useCallback } from 'react';

import styled, { useTheme } from 'styled-components/native';

// Components
import { Icon } from '../icon';
import { AnimatedTouchable } from '../animated-touchable';

// Constants
import { ICONS } from '../../constants/icons';
import { OFFERS_ACTIVITY_ROUTE } from '../../constants/routes';
import { colors, typo } from '../../theme';
import { DARK_THEME } from '../../constants/themes';

// Utils
import { navigate } from '../../router/navigation-service';

// Hooks
import { useEarnPendingEarnings } from '../../hooks/query/useEarnPendingEarnings';

const Wrapper = styled(AnimatedTouchable)`
  background-color: ${({ theme }) => (theme.type === DARK_THEME ? theme.colors.background7 : colors.white)};
  padding: 4px 5px 4px 13px;
  border-radius: 28px;
  display: flex;
  align-items: center;
  flex-direction: row;
  gap: 7px;
  border: 1px solid ${({ theme }) => (theme.type === DARK_THEME ? 'transparent' : theme.colors.dark)};
`;

const Circle = styled.View`
  height: 20px;
  width: 20px;
  border-radius: 100px;
  background-color: ${colors.lime};
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ theme }) => (theme.type === DARK_THEME ? 'transparent' : theme.colors.dark)};
`;

const Span = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.middle}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const ActivityButton = memo(() => {
  const theme = useTheme();
  const { data: pendingEarnings } = useEarnPendingEarnings();

  const handlePress = useCallback(async () => {
    navigate(OFFERS_ACTIVITY_ROUTE);
  }, []);

  return (
    <Wrapper onPress={handlePress} theme={theme}>
      <Span>{pendingEarnings ? 'Pending rewards' : 'Your rewards'}</Span>
      <Circle>
        <Icon
          name={ICONS.ARROW_RIGHT}
          size={12}
          color={theme.type === DARK_THEME ? colors.dark : theme.colors.textPrimary}
        />
      </Circle>
    </Wrapper>
  );
});
