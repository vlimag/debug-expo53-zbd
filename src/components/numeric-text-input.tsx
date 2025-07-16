import React from 'react';
import { KeyboardTypeOptions } from 'react-native';
import { TextInputMask } from 'react-native-masked-text';

const OPTIONS = {
  precision: 0,
  delimiter: ',',
  separator: '.',
  unit: '',
};

type Props = {
  placeholder: string;
  value: string;
  onBlur: (...args: Array<any>) => any;
  onChangeText: (...args: Array<any>) => any;
  maxLength: number;
  style: Record<string, any>;
  placeholderTextColor: string;
  keyboardType?: KeyboardTypeOptions;
};
// NOTE: when using this component, keep in mind that the submit value
// will include the commas, make sure to parse out the commas if not needed
export const NumericTextInput = ({
  placeholder = '10',
  value,
  onBlur,
  onChangeText,
  maxLength = 6,
  style,
  placeholderTextColor,
  keyboardType,
}: Props) => {
  const commaCount = value?.split(',').length - 1;
  return (
    <TextInputMask
      type="money"
      keyboardType={keyboardType}
      options={OPTIONS}
      maxLength={parseInt(String(maxLength + commaCount))}
      placeholder={placeholder}
      value={value}
      onBlur={onBlur}
      placeholderTextColor={placeholderTextColor}
      onChangeText={onChangeText}
      style={style}
    />
  );
};
