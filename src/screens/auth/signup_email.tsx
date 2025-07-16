/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';

// Components
import { Button } from '../../components/atoms/buttons/button';
import { Input } from '../../components/atoms/input';

// Constants
import { colors } from '../../theme';
import { EMAIL_REGEX } from '../../constants/regex';

type SignUpInputProps = {
  value: string;
  onChange: (...args: Array<any>) => any;
  handleSubmit: (...args: Array<any>) => any;
  isEmail?: Boolean;
  inputProps?: Record<string, any>;
  ctaProps?: Record<string, any>;
};

export const SignUpInput = ({
  onChange,
  handleSubmit,
  value,
  isEmail,
  inputProps,
  ctaProps = {},
}: SignUpInputProps) => {
  const validate = (text) => (isEmail ? String(text).toLowerCase().match(EMAIL_REGEX) : !!text);

  return (
    <>
      <Input
        value={value}
        blurOnSubmit={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        defaultValue={value || ''}
        autoCapitalize="none"
        onChangeText={onChange}
        placeholder="Email"
        style={{
          color: colors.offBlack2,
        }}
        gutterBottom={20}
        autoCompleteType="email"
        {...inputProps}
      />
      <Button disabled={!validate(value)} text="Next" onPress={handleSubmit} {...ctaProps} />
    </>
  );
};
