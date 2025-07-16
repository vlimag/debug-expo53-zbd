import { View, TextInput } from 'react-native';
import React from 'react';
import { withTheme } from '../../containers/with-theme';
import styles from './styles';

type Props = {
  value: any;
  theme: any;
  inputStyle: any;
  onChangeText: any;
  textInputProps: any;
  onSubmitEditing: any;
  inputContainerStyle: any;
  hasNoSelectedUsers: boolean;
  testID?: string;
  accessibilityLabel?: string;
  onKeyPress: (...args: Array<any>) => any;
};

const InputComponent = (props: Props) => {
  const {
    value,
    theme,
    inputStyle,
    onChangeText,
    onSubmitEditing,
    inputContainerStyle,
    hasNoSelectedUsers,
    textInputProps,
    testID,
    accessibilityLabel,
    onKeyPress,
  } = props;
  const noPaddingStyles = {
    paddingLeft: hasNoSelectedUsers ? 13 : 5,
  };
  return (
    <View
      style={[
        styles.textInputContainer,
        inputContainerStyle,
        {
          backgroundColor: theme.colors.listItemBorder,
        },
      ]}
    >
      <TextInput
        {...textInputProps}
        style={[
          styles.textInput,
          inputStyle,
          {
            color: theme.colors.listItemText,
            backgroundColor: theme.colors.listItemBorder,
          },
          noPaddingStyles,
        ]}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        underlineColorAndroid="transparent"
        onKeyPress={(e) => onKeyPress && onKeyPress(e, value)}
      />
    </View>
  );
};

export const Input: any = withTheme(InputComponent);
