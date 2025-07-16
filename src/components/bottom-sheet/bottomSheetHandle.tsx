import React from 'react';
import { StyleSheet, View } from 'react-native';
import styled from 'styled-components/native';
import { colors, spacing } from '../../theme';

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: spacing.base * 2,
  },
  indicator: {
    width: 40,
    height: 4,
    borderRadius: 4,
    alignSelf: 'center',
    opacity: 0.7,
  },
});

// Todo - add Prop Types
const BottomSheetHandleComponent = ({ theme }: any) => {
  return (
    <View
      style={{
        ...styles.wrapper,
        borderColor: theme.colors.neutralBorderBottomSheet,
        backgroundColor: theme.colors.bottomSheetBackgroundColor,
      }}
    >
      <View style={{ ...styles.indicator, backgroundColor: theme.colors.defaultText }} />
    </View>
  );
};

export default BottomSheetHandleComponent;

export const TopHandle = styled.View`
  width: 50px;
  height: 5px;
  position: absolute;
  border-radius: 5px;
  top: ${spacing.base * 2}px;
  left: 50%;
  margin-left: -25px;
  background-color: ${colors.gray};
`;
