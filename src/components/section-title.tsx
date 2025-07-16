import React, { JSX } from 'react';
import { useTheme } from 'styled-components';
import { Text, StyleSheet, TouchableOpacity, Image, ImageSourcePropType } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

// Constants
import { typo, spacing, colors } from '../theme';

// Components
import { Icon } from './icon';

// Constants
import { RESIZE_CONTAIN } from '../constants/image';
import { ICONS } from '../constants/icons';

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: 1.5 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noBorderBottom: {
    borderBottomColor: 'transparent',
  },
  noPaddingLeftWrapper: {
    paddingLeft: 0,
  },
  noPaddingTopWrapper: {
    paddingTop: 0,
  },
  title: {
    fontSize: typo.size.mini,
    letterSpacing: typo.letterSpacing.loose,
  },
  warning: {
    fontSize: 12,
    fontFamily: typo.main.whyteRegular,
    color: colors.red2,
  },
  actionWrapper: {
    paddingLeft: spacing.base, // making it easier to press
  },
});

export type SectionTitleProps = {
  prefixImage?: ImageSourcePropType;
  prefixImageSize?: number;
  prefixIcon?: JSX.Element;
  customWrapperStyles?: Object;
  label: string;
  actionIcon?: string;
  action?: (...args: Array<any>) => any;
  customFont?: string;
  warning?: string;
  customFontSize?: number;
  noCapitalize?: boolean;
  noTextTransform?: Boolean;
  noPaddingTop?: boolean;
  noPaddingLeft?: boolean;
  noBorderBottom?: boolean;
  customFontColor?: string;
  customBackground?: string;
  longPressAction?: (...args: Array<any>) => any;
  animation?: boolean;
  enteringDelay?: number;
};

export const SectionTitle = ({
  label,
  action,
  warning,
  customFont,
  actionIcon,
  noPaddingTop,
  noCapitalize,
  noPaddingLeft,
  noBorderBottom,
  longPressAction,
  customFontColor,
  customFontSize,
  customBackground,
  noTextTransform,
  prefixImage,
  prefixIcon,
  prefixImageSize,
  customWrapperStyles,
  animation,
  enteringDelay,
}: SectionTitleProps) => {
  const theme = useTheme();
  return (
    <Animated.View
      entering={animation ? FadeInDown.delay(enteringDelay || 100) : undefined}
      style={[
        styles.wrapper,
        {
          backgroundColor: customBackground || 'transparent',
          borderBottomColor: theme.colors.sectionTitleBorderBottom,
        },
        customWrapperStyles,
        noPaddingTop && styles.noPaddingTopWrapper,
        noPaddingLeft && styles.noPaddingLeftWrapper,
        noBorderBottom && styles.noBorderBottom,
      ]}
    >
      {prefixImage && (
        <Image
          style={{
            width: prefixImageSize || 13,
            height: prefixImageSize || 13,
          }}
          resizeMode={RESIZE_CONTAIN}
          source={prefixImage}
        />
      )}
      {prefixIcon && prefixIcon}
      <Text
        style={[
          styles.title,
          {
            fontSize: customFontSize || 14,
            fontFamily: customFont || typo.main.whyteBold,
            textTransform: noTextTransform || noCapitalize ? 'none' : 'capitalize',
            color: customFontColor || theme.colors.sectionTitleText,
          },
        ]}
      >
        {label}
      </Text>
      {warning && <Text style={[styles.title, styles.warning]}>{warning}</Text>}
      {action && (
        <TouchableOpacity
          style={styles.actionWrapper}
          onPress={() => action?.()}
          onLongPress={() => longPressAction?.()}
        >
          <Icon name={actionIcon || ICONS.PLUS} color={theme.colors.defaultText} size={22} />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};
