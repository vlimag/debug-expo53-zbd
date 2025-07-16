import { Text, TouchableOpacity } from 'react-native';
import { useTheme } from 'styled-components/native';
import React, { memo } from 'react';
import styles from './styles';

type Props = {
  label: string;
  onPress?: (...args: Array<any>) => any;
  tagTextStyle?: any;
  tagContainerStyle?: any;
};

export const Tag = memo(
  ({ label, onPress, tagTextStyle, tagContainerStyle }: Props) => {
    const theme = useTheme();
    return (
      <TouchableOpacity
        style={[
          styles.tag,
          tagContainerStyle,
          {
            backgroundColor: theme.colors.peerPaymentSelectedTagBackground,
          },
        ]}
        onPress={onPress}
      >
        <Text
          style={[
            styles.tagLabel,
            tagTextStyle,
            {
              color: theme.colors.peerPaymentSelectedTagText,
            },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  },
  (prevProps, nextProps) =>
    prevProps.label === nextProps.label &&
    prevProps.onPress === nextProps.onPress &&
    prevProps.tagTextStyle === nextProps.tagTextStyle &&
    prevProps.tagContainerStyle === nextProps.tagContainerStyle
);
