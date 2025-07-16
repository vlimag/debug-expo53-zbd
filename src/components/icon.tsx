/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import FeatherIcon from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import RemixIcon from 'react-native-remix-icon';
import { View, Image, StyleProp, ImageStyle } from 'react-native';
import React, { memo } from 'react';
import { CUSTOM_ICON_MAP, FONT_AWESOME, FONT_AWESOME_5, MATERIAL, REMIX, ICONS } from '../constants/icons';
import { colors } from '../theme';

export type IconProps = {
  name: any;
  style?: any;
  size?: number;
  type?: string;
  color?: string;
};
// For icons we use a combination of FeatherIcons (feathericons.com)
// and custom zebedee icons that are imported through images
// The ICONS constants file will host all of the names of the icons
// any icons that ARE prefixed with `z-ICONNAME` will use the custom
// zebedee icons
export const Icon = memo(({ name, size, color, type, style }: IconProps): any => {
  if (String(name).startsWith('z-')) {
    return <ZEBEDEEIcon name={name} size={size} color={color} />;
  }

  let SelectedIcon;

  switch (type) {
    case FONT_AWESOME:
      SelectedIcon = FontAwesome;
      break;

    case FONT_AWESOME_5:
      SelectedIcon = FontAwesome5;
      break;

    case REMIX:
      SelectedIcon = RemixIcon;
      break;

    case MATERIAL:
      SelectedIcon = MaterialIcons;
      break;

    default:
      SelectedIcon = FeatherIcon;
      break;
  }

  return <SelectedIcon style={style || {}} name={name} size={size} color={color} />;
});
const customIconStyles: StyleProp<ImageStyle> = {
  width: '100%',
  height: '100%',
};

export const ZEBEDEEIcon = ({ name, size, color }: IconProps): any => {
  let source = name;

  // Until we come up with personalized SVG illustrations / iconography from
  // a designer, we must make use of some PNG files for imagery/icons. For that
  // we must handle coloring separately.
  // ZEBEDEE QR ICON
  if (name === ICONS.Z_QR_CODE && (color === colors.black || color === colors.offBlack)) {
    source = ICONS.Z_QR_CODE_DARK;
  }

  // ZEBEDEE ZEB LOGO ICON
  if (name === ICONS.Z_ZEB_LOGO && (color === colors.black || color === colors.offBlack)) {
    source = ICONS.Z_ZEB_LOGO_DARK;
  }

  return (
    <View
      style={{
        height: size,
        width: size,
        /**
         * when we "shouldHide" the button, we set the color to transparent
         * however if its a ZBD icon that doesn't work so we use opacity here instead
         */
        opacity: color === 'transparent' ? 0 : 1,
      }}
    >
      <Image source={CUSTOM_ICON_MAP[source]} style={customIconStyles} resizeMode="contain" />
    </View>
  );
};
