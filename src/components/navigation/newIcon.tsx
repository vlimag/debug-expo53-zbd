import React, { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSelector } from 'react-redux';

// Constants
import { colors, typo } from '../../theme';
import { newIconRoutes } from '../../constants/navigation';

// Selectors
import { selectAccountCreatedAt } from '../../selectors/account';

// Utils
import { getHideNewButton, setHideNewButton } from '../../utils/navigation';

const IconWrapper = styled(Animated.View)<{ $bgColor: string }>`
  background-color: ${({ $bgColor }) => $bgColor || 'transparent'};
  padding: 3px 6px;
  border-radius: 20px;
  position: absolute;

  top: -14px;
  z-index: 1;
`;

const IconLabel = styled.Text`
  color: ${colors.blackBlue};
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.nano}px;
`;

export const NavigationNewIcon = ({
  color,
  route,
  currentRoute,
}: {
  color: string;
  route: string;
  currentRoute: string;
}) => {
  const [shouldShow, setShouldShow] = useState(false);
  const accountCreatedAt = useSelector(selectAccountCreatedAt);

  const shouldShowNewButton = useCallback(async () => {
    const shouldHide = await getHideNewButton(route);
    return setShouldShow(newIconRoutes[route] && !shouldHide);
  }, [accountCreatedAt]);

  useEffect(() => {
    shouldShowNewButton();
  }, []);

  useEffect(() => {
    if (newIconRoutes[route] && currentRoute === route) {
      setShouldShow(false);
      setHideNewButton(route);
    }
  }, [currentRoute]);

  return (
    shouldShow && (
      <IconWrapper entering={FadeInDown} exiting={FadeOutDown} $bgColor={color}>
        <IconLabel>NEW</IconLabel>
      </IconWrapper>
    )
  );
};
