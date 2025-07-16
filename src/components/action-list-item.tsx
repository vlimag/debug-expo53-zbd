/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { spacing, typo, vars, colors } from '../theme';
import { withTheme } from '../containers/with-theme';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 2 * spacing.base,
    paddingLeft: 3 * spacing.base,
    paddingRight: 2 * spacing.base,
    paddingBottom: 3 * spacing.base,
    justifyContent: 'space-between',
    borderBottomWidth: vars.borderWidth,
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
    paddingTop: 2 * spacing.base,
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
  buttonWrapper: {
    paddingTop: 10,
  },
  buttonText: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
    color: colors.lime,
  },
});

export type ActionListItemProps = {
  title: string;
  theme: Record<string, any>;
  onPress: (...args: Array<any>) => any;
  description: string;
  buttonText: string;
  isButtonVisible: boolean;
};

const ActionListItemComponent = ({
  title,
  theme,
  description,
  onPress,
  buttonText,
  isButtonVisible,
}: ActionListItemProps) => (
  <View
    style={[
      styles.wrapper,
      {
        borderBottomColor: theme.colors.listItemBorder,
        backgroundColor: theme.colors.listItemBackground,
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
    </View>
    <View style={styles.rightSide}>
      {isButtonVisible && (
        <TouchableOpacity style={styles.buttonWrapper} onPress={onPress}>
          <Text style={styles.buttonText}>{buttonText}</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

export const ActionListItem: any = withTheme(ActionListItemComponent);
