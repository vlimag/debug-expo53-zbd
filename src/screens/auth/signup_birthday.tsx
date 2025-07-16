/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useRef, useState } from 'react';
import DatePicker from 'react-native-date-picker';
import styled from 'styled-components/native';
import { Platform, View } from 'react-native';
import { useSelector } from 'react-redux';

// Components
import { Button } from '../../components/atoms/buttons/button';
import { Input } from '../../components/atoms/input';

// Utils
import { formatFromNow, formatDate, formatDateUserFriendly } from '../../utils/datetime';
import { toastError } from '../../utils/toast';
import { setE2EBdayEnabled, shouldApplyE2EMocksWithEmail } from '../../utils/e2e-tests';

// Selectors
import { selectUserEmail } from '../../selectors/account';

// Constants
import { colors, spacing, typo } from '../../theme';
import { PLATFORM_IOS } from '../../constants/platform';
import { AUTH_SET_BIRTHDAY_WRAPPER } from '../../constants/tests';
import { AUTH_BDAY_SCREEN_NEXT_BTN, AUTH_BIRTHDAY_PICKER_WRAPPER } from '../../../e2e/test/constants';

type SignUpBirthdayProps = {
  date: Date;
  onChange: (...args: Array<any>) => any;
  handleSubmit: (...args: Array<any>) => any;
};
const Wrapper = styled.View`
  justify-content: space-between;
  align-items: center;
  flex: 1;
  padding-bottom: ${Platform.OS === PLATFORM_IOS ? 0 : 40}px;
`;

const InnerWrapper = styled.View`
  width: 100%;
  flex: 1;
`;

const DescriptionText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${colors.offBlack2};
  text-align: center;
  font-weight: 400;
  font-size: 14px;
  margin-bottom: 24px;
`;

export const SignUpBirthday = ({ onChange, date, handleSubmit }: SignUpBirthdayProps) => {
  const [hasChanged, setHasChanged] = useState(false);
  const userEmail = useSelector(selectUserEmail);
  const ref = useRef();

  const validateDate = () => {
    const fromNow = formatFromNow(date);
    return parseInt(fromNow.split('Y')?.[0] || '0') >= 18;
  };

  useEffect(() => {
    setHasChanged(formatDate(date) !== formatDate(new Date()));
  }, [date]);

  useEffect(() => {
    shouldApplyE2EMocksWithEmail({ email: userEmail }) && onChange(new Date('1990-01-01'));
  }, [userEmail]);

  const handlePress = () => {
    if (!validateDate()) return toastError('You must be 18 years or older to use ZBD.');
    // E2E Related flow
    setE2EBdayEnabled();
    return handleSubmit?.();
  };

  return (
    <Wrapper testID={AUTH_SET_BIRTHDAY_WRAPPER}>
      <InnerWrapper>
        <DescriptionText>ZBD is for people over 18 (sorry kids)</DescriptionText>
        <Input
          ref={ref}
          editable={false}
          defaultValue={hasChanged ? `Your Birthday: ${formatDateUserFriendly(date)}` : ''}
          placeholder="Your Birthday"
          gutterBottom={spacing.base * 3}
          style={{
            color: colors.offBlack2,
          }}
        />
        <Button
          disabled={!shouldApplyE2EMocksWithEmail({ email: userEmail }) && !hasChanged}
          style={{
            marginTop: 10,
          }}
          testID={AUTH_BDAY_SCREEN_NEXT_BTN}
          accessibilityLabel={AUTH_BDAY_SCREEN_NEXT_BTN}
          text="Next"
          onPress={handlePress}
        />
      </InnerWrapper>
      <View testID={AUTH_BIRTHDAY_PICKER_WRAPPER} accessibilityLabel={AUTH_BIRTHDAY_PICKER_WRAPPER}>
        <DatePicker
          fadeToColor={colors.offWhite3}
          maximumDate={new Date()}
          textColor={colors.offBlack2}
          mode="date"
          date={date}
          onDateChange={onChange}
        />
      </View>
    </Wrapper>
  );
};
