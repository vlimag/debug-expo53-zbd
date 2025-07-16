import React from 'react';
import { TouchableOpacity } from 'react-native';

// Components
import { useSelector } from 'react-redux';
import { Icon } from './icon';

// Constants
import { ICONS, REMIX } from '../constants/icons';

// Selectors
import { selectTheme } from '../selectors/theme';

type Props = {
  handlePress: (...args: Array<any>) => any;
};

export const MoreButton = ({ handlePress }: Props) => {
  const theme = useSelector(selectTheme);
  return (
    <TouchableOpacity onPress={handlePress}>
      <Icon name={ICONS.RMX_MORE} type={REMIX} color={theme.colors.textPrimary} />
    </TouchableOpacity>
  );
};
