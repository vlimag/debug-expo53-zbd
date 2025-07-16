/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { defaultZUserImage } from '../constants/zebedee';
import { withTheme } from '../containers/with-theme';
import { typo, vars } from '../theme';

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: 20,
    paddingBottom: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 25,
    textAlign: 'center',
    fontFamily: typo.main.bold,
  },
  email: {
    fontSize: 14,
    paddingTop: 2,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.loose,
  },
  description: {
    fontSize: 16,
    paddingTop: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.loose,
  },
  imageWrapper: {
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: vars.zTagIconSize + 1,
    height: vars.zTagIconSize + 1,
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  image: {
    width: vars.zTagIconSize,
    height: vars.zTagIconSize,
    borderRadius: vars.borderRadius,
  },
});

export type Props = {
  bio: string;
  name: string;
  theme: Record<string, any>;
  image: string;
  username: string;
  isLoading: boolean;
};

const GamertagDetailsComponent = ({ bio, name, theme, image, username, isLoading }: Props) => (
  <View style={styles.wrapper}>
    {!isLoading ? (
      <>
        <View
          style={[
            styles.imageWrapper,
            {
              borderColor: theme.colors.userZTagBorder,
            },
          ]}
        >
          <Image
            source={{
              uri: image ? image : defaultZUserImage,
            }}
            style={styles.image}
          />
        </View>
        <Text
          style={[
            styles.name,
            {
              color: theme.colors.userZTagName,
            },
          ]}
        >
          {username}
        </Text>
        <Text
          style={[
            styles.email,
            {
              color: theme.colors.userZTagEmail,
            },
          ]}
        >
          {name}
        </Text>
        <Text
          style={[
            styles.description,
            {
              color: theme.colors.userZTagName,
            },
          ]}
        >
          {bio}
        </Text>
      </>
    ) : (
      <View>
        <ActivityIndicator size={50} color={theme.colors.paymentDetailsLoader} />
      </View>
    )}
  </View>
);

export const GamertagDetails: any = withTheme(GamertagDetailsComponent);
