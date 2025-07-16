import React from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Selectors
import { selectTheme } from '../selectors/theme';

// Components
import { Icon } from './icon';
import { LIGHT_THEME } from '../constants/themes';
import { colors } from '../theme';
import { ICONS, REMIX } from '../constants/icons';

const Circle = styled.View`
  border: 1px solid white;
  border-color: ${({ $selected, $saved, $theme }) =>
    $saved
      ? colors.magicBlue
      : $selected
      ? 'grey'
      : $theme.type === LIGHT_THEME
      ? $theme.colors.listItemSecondaryIcon
      : 'white'};
  height: 24px;
  width: 24px;
  border-radius: 12px;
  background-color: ${({ $selected, $saved }) => ($saved ? colors.magicBlue : $selected ? 'grey' : 'transparent')};
  display: flex;
  align-items: center;
  justify-content: center;
`;

type TickCircleProps = {
  saved: boolean;
  selected: boolean;
};

export const TickCircle = ({ selected, saved }: TickCircleProps) => {
  const theme = useSelector(selectTheme);
  return (
    <Circle $theme={theme} $selected={selected} $saved={saved}>
      {(saved || selected) && <Icon name={ICONS.RMX_CHECK} color="white" type={REMIX} size={16} />}
    </Circle>
  );
};
