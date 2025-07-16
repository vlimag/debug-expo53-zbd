import React, { ReactNode } from 'react';
import { Menu, MenuOptions, MenuTrigger, renderers } from 'react-native-popup-menu';
import styled from 'styled-components/native';

// Constants
import { ICONS, REMIX } from '../constants/icons';
import { colors, spacing, typo, vars } from '../theme';

// Components
import { Icon } from './icon';

const { Popover } = renderers;
const PopOverContainer = styled.View`
  padding: ${spacing.base * 2}px;
`;

const PopOverLabel = styled.Text`
  color: ${colors.black};
  font-family: ${typo.main.whyteRegular};
  text-align: center;
`;

type Props = {
  theme: Record<string, any>;
  text: string;
  iconStyles?: Record<string, any>;
  placement?: string;
  icon?: ReactNode;
  popoverBg?: string;
  iconSize?: number;
};

export const PopupText = ({ theme, text, icon, popoverBg, iconStyles, placement, iconSize = 18 }: Props) => (
  <Menu
    renderer={Popover}
    rendererProps={{
      anchorStyle: {
        backgroundColor: popoverBg ? popoverBg : theme.colors.popUpBackground,
        borderWidth: 0,
      },
      preferredPlacement: 'top',
      placement: placement ? placement : undefined,
    }}
  >
    <MenuTrigger
      customStyles={{
        triggerWrapper: {
          marginRight: placement === 'right' ? 5 : 0,
        },
      }}
    >
      {icon ? (
        icon
      ) : (
        <Icon
          style={iconStyles}
          name={ICONS.RMX_QUESTION}
          type={REMIX}
          size={iconSize}
          color={theme.colors.neutralText}
        />
      )}
    </MenuTrigger>
    <MenuOptions
      customStyles={{
        optionsContainer: {
          shadowColor: 'transparent',
          borderRadius: vars.borderRadius,
          backgroundColor: popoverBg ? popoverBg : theme.colors.popUpBackground,
        },
      }}
    >
      <PopOverContainer>
        <PopOverLabel>{text}</PopOverLabel>
      </PopOverContainer>
    </MenuOptions>
  </Menu>
);
