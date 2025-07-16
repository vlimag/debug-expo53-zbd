/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { Animated } from 'react-native';
import styled, { css } from 'styled-components/native';

// Constants
import { colors, spacing, typo } from '../theme';

const OutterWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
`;

const RowContainer = styled.View`
  flex-direction: row;
  padding: ${spacing.base * 1.5}px ${spacing.base * 3}px 0;
  justify-content: space-between;
  border-bottom-width: 1px;
  border-color: ${({ theme }) => theme.colors.neutralBorder};
  background-color: ${({ theme }) => theme.colors.background};
`;

const LeftContainer = styled.View`
  flex-direction: row;
  flex: 1;
`;

const ItemContainer = styled.TouchableOpacity`
  ${({ $isActive }) =>
    $isActive &&
    css`
      border-bottom-width: 2px;
      border-bottom-color: ${colors.magicBlue};
    `};
  margin-bottom: -1px;
  padding-bottom: ${spacing.base}px;
  margin-right: ${spacing.base * 2}px;
`;

const ItemLabel = styled(Animated.Text)`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.middle}px;
`;

type Props = {
  state: Record<string, any>;
  descriptors: Record<string, any>;
  navigation: Record<string, any>;
  position: {
    interpolate: (args: Record<string, any>) => any;
  };
};

export const NotificationsNavBar = ({ state, descriptors, navigation, position }: Props) => (
  <OutterWrapper>
    <RowContainer>
      <LeftContainer>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              // The `merge: true` option makes sure that the params inside the tab screen are preserved
              navigation.navigateDeprecated({
                name: route.name,
                merge: true,
              });
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const inputRange = state.routes.map((_, i) => i);
          const opacity =
            inputRange.length > 1
              ? position.interpolate({
                  inputRange,
                  outputRange: inputRange.map((i) => (i === index ? 1 : 0.9)),
                })
              : 1;
          return (
            <ItemContainer
              key={index}
              accessibilityRole="button"
              accessibilityState={
                isFocused
                  ? {
                      selected: true,
                    }
                  : {}
              }
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              $isActive={isFocused}
            >
              <ItemLabel
                $isActive={isFocused}
                style={{
                  opacity,
                }}
              >
                {label}
              </ItemLabel>
            </ItemContainer>
          );
        })}
      </LeftContainer>
    </RowContainer>
  </OutterWrapper>
);
