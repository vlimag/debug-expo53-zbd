import { View, StyleSheet } from 'react-native';
import React from 'react';
import { withTheme } from '../containers/with-theme';
import { Button } from './atoms/button';
import { isIphoneX } from '../utils/iphone-x';

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: 15,
    paddingBottom: isIphoneX() ? 40 : 15,
    flexDirection: 'row',
    paddingHorizontal: 15,
    alignItems: 'center',
  },
  spacer: {
    height: 10,
  },
  isFluidWrapper: {},
  isFixedWrapper: {},
  isVerticalWrapper: {
    flexDirection: 'column',
  },
  buttonWrapper: {
    width: '50%',
  },
  buttonRight: {
    paddingLeft: 5,
  },
  buttonLeft: {
    paddingRight: 5,
  },
});

export type BottomActionProps = {
  isFluid: boolean;
  isFixed: boolean;
  isVertical: boolean;
  hasTwoButtons: boolean;
  buttonTwoLabel: string;
  buttonTwoOnPress: (...args: Array<any>) => any;
  buttonTwoType: string;
  buttonTwoIcon: string;
  buttonTwoIconType?: string;
  buttonOneLabel: string;
  buttonOneOnPress: (...args: Array<any>) => any;
  buttonOneIcon: string;
  buttonOneIconType?: string;
  buttonOneType: string;
  buttonOneIsLoading: boolean;
  buttonOneIsDisabled: boolean;
  buttonTwoIsLoading: boolean;
  buttonTwoIsDisabled: boolean;
  theme: Record<string, any>;
  buttonOneTestID?: string;
  buttonOneAccessibilityLabel?: string;
};

const BottomActionsComponent = ({
  isFixed,
  isFluid,
  isVertical,
  hasTwoButtons,
  buttonTwoLabel,
  buttonTwoOnPress,
  buttonTwoIcon,
  buttonTwoIconType,
  buttonTwoType,
  buttonOneLabel,
  buttonOneOnPress,
  buttonOneIcon,
  buttonOneIconType,
  buttonOneType,
  buttonOneIsLoading,
  buttonOneIsDisabled,
  buttonTwoIsLoading,
  buttonTwoIsDisabled,
  buttonOneTestID,
  buttonOneAccessibilityLabel,
}: BottomActionProps) => {
  const buttonTwo = (
    <Button
      icon={buttonTwoIcon}
      iconType={buttonTwoIconType}
      type={buttonTwoType}
      label={buttonTwoLabel}
      onPress={buttonTwoOnPress}
      isLoading={buttonTwoIsLoading}
      isDisabled={buttonTwoIsDisabled}
    />
  );
  const buttonOne = (
    <Button
      testID={buttonOneTestID}
      accessibilityLabel={buttonOneAccessibilityLabel}
      icon={buttonOneIcon}
      iconType={buttonOneIconType}
      type={buttonOneType}
      label={buttonOneLabel}
      onPress={buttonOneOnPress}
      isLoading={buttonOneIsLoading}
      isDisabled={buttonOneIsDisabled}
    />
  );
  const twoVerticalButtons = (
    <>
      {buttonTwo}
      <View style={styles.spacer} />
      {buttonOne}
    </>
  );
  const twoHorizontalButtons = (
    <>
      <View style={[styles.buttonWrapper, styles.buttonLeft]}>{buttonOne}</View>
      <View style={[styles.buttonWrapper, styles.buttonRight]}>{buttonTwo}</View>
    </>
  );
  return (
    <View
      style={[
        styles.wrapper,
        isFluid && styles.isFluidWrapper,
        isFixed && styles.isFixedWrapper,
        isVertical && styles.isVerticalWrapper,
      ]}
    >
      {!hasTwoButtons && buttonOne}
      {hasTwoButtons && isVertical && twoVerticalButtons}
      {hasTwoButtons && !isVertical && twoHorizontalButtons}
    </View>
  );
};

export const BottomActions: any = withTheme(BottomActionsComponent);
