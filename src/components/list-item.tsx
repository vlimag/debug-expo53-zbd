/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo } from 'react';
import { View, Text, Image, ImageSourcePropType } from 'react-native';
import { useSelector } from 'react-redux';
import TouchableRipple from 'react-native-material-ripple';
import Svg, { Path } from 'react-native-svg';
import styled, { css } from 'styled-components/native';

// Components
import { Icon } from './icon';

// Assets
import bitstampBInverseLogo from '../assets/images/integrations/bitstamp-b-inverse.png';
import bitstampBLogo from '../assets/images/integrations/bitstamp-b.png';

// Constants
import { LIGHT_THEME } from '../constants/themes';
import { typo, icons, vars, colors } from '../theme';
import { LIST_ITEM_PRIMARY } from '../constants/list-item';
import { ICONS, REMIX } from '../constants/icons';

// Selectors
import { selectTheme } from '../selectors/theme';

const ARROW_RIGHT_ICON = 'arrow-right';
const IconContainer = styled.View`
  display: flex;
  flex-direction: row;
`;

const Description = styled.Text`
  padding-top: 1px;
  padding-left: 35px;
  max-width: 95%;
  color: ${({ theme }) => theme.colors.listItemText};
  font-family: ${typo.main.whyteRegular};
  line-height: 20px;
`;

const Wrapper = styled(TouchableRipple)`
  flex-direction: row;
  align-items: center;
  padding-left: 25px;
  padding-right: 25px;
  justify-content: space-between;
  border-top-width: ${vars.borderWidth}px;
  border-right-width: ${vars.borderWidth}px;
  ${(props) =>
    props.isLastItem &&
    css`
      border-bottom-width: ${vars.borderWidth}px;
    `};
  padding-top: ${({ type }) => (type === LIST_ITEM_PRIMARY ? '22px' : '14px')};
  padding-bottom: ${({ type }) => (type === LIST_ITEM_PRIMARY ? '22px' : '14px')};
  border-top-color: ${({ customBorderColor, type, theme }) =>
    customBorderColor || (type === LIST_ITEM_PRIMARY ? theme.colors.listItemBorder : 'transparent')};
  border-right-color: ${({ type, theme }) =>
    type === LIST_ITEM_PRIMARY ? theme.colors.listItemBorder : 'transparent'};
  border-bottom-color: ${({ type, customBorderColor, theme }) =>
    customBorderColor || (type === LIST_ITEM_PRIMARY ? theme.colors.listItemBorder : 'transparent')};
  background-color: ${({ $customBackground }) => $customBackground || 'transparent'};
  ${({ noBorderTop }) => noBorderTop && `border-top-width: 0`};
`;

const StyledLabel = styled(Text)`
  padding-left: 15px;
  font-size: ${({ bold }) => (!bold ? typo.size.middle : typo.size.medium)}px;
  letter-spacing: ${typo.letterSpacing.looser}px;
  color: ${({ theme }) => theme.colors.listItemText};
  font-family: ${({ bold }) => (!bold ? typo.main.whyteRegular : typo.main.whyteBold)};
  top: ${({ bold }) => (!bold ? -1 : -3)}px;
`;

const StyledImage = styled.Image`
  height: 26px;
  width: 18px;
`;

const ImageWrapper = styled.View`
  width: 18px;
  align-items: flex-end;
`;

type ImageIcon = {
  dark: ImageSourcePropType;
  light: ImageSourcePropType;
  customSize: number;
};

export type ListItemProps = {
  label: string;
  description?: string;
  iconType?: string;
  customBackground?: string;
  iconName?: string;
  onPress: (...args: Array<any>) => any;
  rightIconColor?: string;
  hasArrow?: boolean;
  isLastItem?: boolean;
  svgIconPath?: string;
  type?: string;
  labelStyles?: Record<string, any>;
  imageIcon?: ImageIcon;
  isBitstamp?: boolean | null | undefined;
  noBorderTop?: boolean | null | undefined;
  redirect?: boolean;
  showRightIcon?: boolean;
  customBorderColor?: string;
  wrapperStyles?: Record<string, any>;
  bold?: boolean;
};

export const ListItem = memo(
  ({
    label,
    bold = false,
    description,
    onPress,
    redirect,
    iconName,
    svgIconPath,
    showRightIcon,
    iconType,
    imageIcon,
    isBitstamp = false,
    labelStyles = {},
    type = LIST_ITEM_PRIMARY,
    customBackground,
    wrapperStyles = {},
    ...rest
  }: ListItemProps) => {
    const theme = useSelector(selectTheme);
    return (
      <Wrapper onPress={onPress} type={type} $customBackground={customBackground} style={wrapperStyles} {...rest}>
        <View
          style={{
            flex: 1,
          }}
        >
          <IconContainer>
            <View>
              {isBitstamp ? (
                <StyledImage source={theme.type === LIGHT_THEME ? bitstampBLogo : bitstampBInverseLogo} />
              ) : svgIconPath ? (
                <Svg
                  fill={theme.type === LIGHT_THEME ? colors.black : colors.white}
                  width="20"
                  height="16"
                  viewBox="0 0 22 16"
                >
                  <Path d={svgIconPath} />
                </Svg>
              ) : iconName ? (
                <Icon name={iconName} size={icons.size.small} color={theme.colors.listItemIcon} type={iconType} />
              ) : imageIcon ? (
                <ImageWrapper>
                  <Image
                    source={theme.type === LIGHT_THEME ? imageIcon.light : imageIcon.dark}
                    style={{
                      height: imageIcon.customSize || 16,
                      width: imageIcon.customSize || 16,
                    }}
                  />
                </ImageWrapper>
              ) : null}
            </View>
            <StyledLabel bold={bold} style={labelStyles}>
              {label}
            </StyledLabel>
          </IconContainer>
          {!!description && <Description>{description}</Description>}
        </View>

        <View>
          {(type === LIST_ITEM_PRIMARY || showRightIcon) && (
            <Icon
              name={redirect ? ICONS.RMX_SHARE : ARROW_RIGHT_ICON}
              type={redirect ? REMIX : null}
              size={icons.size.large}
              color={theme.colors.listItemSecondaryIcon}
            />
          )}
        </View>
      </Wrapper>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.label === nextProps.label &&
      prevProps.description === nextProps.description &&
      prevProps.iconName === nextProps.iconName &&
      prevProps.svgIconPath === nextProps.svgIconPath &&
      prevProps.showRightIcon === nextProps.showRightIcon &&
      prevProps.iconType === nextProps.iconType &&
      prevProps.imageIcon === nextProps.imageIcon &&
      prevProps.customBackground === nextProps.customBackground
    );
  }
);
