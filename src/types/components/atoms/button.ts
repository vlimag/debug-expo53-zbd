import { ReactNode } from 'react';

export enum ButtonTypes {
  SIMPLE_BUTTON = 'SIMPLE_BUTTON',
  DANGER_BUTTON = 'DANGER_BUTTON',
  PRIMARY_BUTTON = 'PRIMARY_BUTTON',
  SUCCESS_BUTTON = 'SUCCESS_BUTTON',
  LINK_BUTTON = 'LINK_BUTTON',
  OVERLAY_BUTTON = 'OVERLAY_BUTTON',
  SECONDARY_BUTTON = 'SECONDARY_BUTTON',
  TRANSPARENT_BUTTON = 'TRANSPARENT_BUTTON',
  SECONDARY_TRANSPARENT_BUTTON = 'SECONDARY_TRANSPARENT_BUTTON',
  TERTIARY_BUTTON = 'TERTIARY_BUTTON',
  QUATERNARY_BUTTON = 'QUATERNARY_BUTTON',
  BORDERED_BUTTON = 'BORDERED_BUTTON',
  MAGIC_GREEN_BUTTON = 'MAGIC_GREEN_BUTTON',
  MAGIC_BLUE_BUTTON = 'MAGIC_BLUE_BUTTON',
  BLUE_BUTTON = 'BLUE_BUTTON',
}

export type ButtonProps = {
  label: string;
  icon?: string;
  testID?: string;
  children: string;
  iconType?: string;
  iconRight?: Boolean;
  noBounce?: boolean;
  onPress: (...args: Array<any>) => any;
  accessibilityLabel?: string;
  isFluid?: boolean;
  activeOpacity?: number;
  isLoading?: boolean;
  isDisabled?: boolean;
  labelStyles?: Record<string, any>;
  customLeftIcon?: () => ReactNode;
  wrapperStyles?: Record<string, any>;
  contentStyles?: Record<string, any>;
  customBackground?: string;
  customBorderRadius?: number;
  iconColor?: string;
  type: ButtonTypes;
  style?: Record<string, any>;
  image?: any;
  ImageRight?: () => ReactNode;
  CustomTouchable?: ReactNode;
  onPressDisabled?: (...args: Array<any>) => any;
  iconSize?: number;
  iconPadding?: number;
};
