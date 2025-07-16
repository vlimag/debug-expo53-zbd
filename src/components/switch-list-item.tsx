/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { View, StyleSheet, Text, Switch, Image } from 'react-native';
import { spacing, typo } from '../theme';
import { withTheme } from '../containers/with-theme';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    paddingTop: 2 * spacing.base,
    paddingLeft: 3 * spacing.base,
    paddingRight: 2 * spacing.base,
    paddingBottom: 2 * spacing.base,
    justifyContent: 'space-between',
  },
  leftSide: {
    flex: 1,
    paddingRight: 20,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  rightSide: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
  },
  description: {
    fontSize: 14,
    paddingTop: 8,
    lineHeight: 20,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.loose,
  },
  imageStyles: {
    width: '100%',
    marginTop: -spacing.base,
  },
});

export type SwitchListItemProps = {
  title: string;
  theme: Record<string, any>;
  topElement: any;
  isChecked: boolean;
  borderRadius?: boolean;
  onChange: (...args: Array<any>) => any;
  description: string;
  customBackground?: string;
};

const SwitchListItemComponent = ({
  title,
  theme,
  onChange,
  isChecked,
  topElement,
  description,
  borderRadius,
  customBackground,
}: SwitchListItemProps) => (
  <View
    style={{
      backgroundColor: customBackground || theme.colors.listItemBackground,
      borderRadius: borderRadius ? 12 : 0,
      overflow: 'hidden',
    }}
  >
    {topElement && <Image source={topElement} style={styles.imageStyles} resizeMode="contain" />}
    <View
      style={[
        styles.wrapper,
        {
          alignItems: description ? 'flex-start' : 'center',
          borderBottomColor: theme.colors.listItemBorder,
        },
      ]}
    >
      <View style={styles.leftSide}>
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.listItemText,
            },
          ]}
        >
          {title}
        </Text>
        {description && (
          <Text
            style={[
              styles.description,
              {
                color: theme.colors.textPrimary,
              },
            ]}
          >
            {description}
          </Text>
        )}
      </View>
      <View
        style={[
          styles.rightSide,
          {
            marginTop: description ? 2 * spacing.base : 0,
          },
        ]}
      >
        <Switch
          value={Boolean(isChecked)}
          onValueChange={onChange}
          thumbColor={theme.colors.listItemSwitchThumbBackground}
          trackColor={{
            false: theme.colors.listItemSwitchTrackBackground,
            true: theme.colors.listItemSwitchTrackActiveBackground,
          }}
        />
      </View>
    </View>
  </View>
);

export const SwitchListItem: any = withTheme(SwitchListItemComponent);
