import { View, StyleSheet, Text, Platform } from 'react-native';
import * as Animatable from 'react-native-animatable';
import React from 'react';
import { withTheme } from '../containers/with-theme';
import { PLATFORM_IOS } from '../constants/platform';
import { colors, typo, vars } from '../theme';
import { Icon } from './icon';

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingTop: 15,
    paddingBottom: 25,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  badge: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
    paddingTop: Platform.OS === PLATFORM_IOS ? 4 : 0,
    paddingLeft: Platform.OS === PLATFORM_IOS ? 1 : 0,
  },
  description: {
    paddingTop: 12,
    marginBottom: -10,
    fontSize: typo.size.mini,
    textTransform: 'uppercase',
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
});

export type BadgeHeaderProps = {
  icon: string;
  color: string;
  label?: string | null | undefined;
  isRotating?: boolean;
  theme: Record<string, any>;
};

const BadgeHeaderComponent = ({ icon, theme, color, label = null, isRotating = false }: BadgeHeaderProps) => {
  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: color,
            borderColor: theme.colors.badgeHeaderBorder,
          },
        ]}
      >
        {isRotating ? (
          <Animatable.View easing="linear" duration={9000} animation="rotate" iterationCount="infinite">
            <Icon name={icon} color={colors.white} size={24} />
          </Animatable.View>
        ) : (
          <Icon size={24} color={colors.white} name={icon} />
        )}
      </View>
      {label && (
        <Text
          style={[
            styles.description,
            {
              color: theme.colors.badgeHeaderDescription,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </View>
  );
};

export const BadgeHeader: any = withTheme(BadgeHeaderComponent);
