/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { ReactNode, useState, useEffect } from 'react';
import styled from 'styled-components/native';
import CheckBox from '@react-native-community/checkbox';

// Utils
import { goToUrl } from '../../router/navigation-service';

// Constants
import { colors, spacing, typo } from '../../theme';
import { ZBD_PRIVACY, ZBD_TERMS } from '../../constants/app-links';

const CheckContainer = styled.Pressable`
  display: flex;
  align-items: center;
  flex-direction: row;
  margin-bottom: ${spacing.base * 3}px;
  gap: 15px;
`;

const Link = styled.Text`
  text-decoration-line: underline;
`;

const Description = styled.Text`
  color: ${({ $hasLightMode }) => ($hasLightMode ? colors.offWhite4 : colors.blackBlue)};
  font-size: 12px;
  flex: 1;
  flex-wrap: wrap;
  font-family: ${typo.main.whyteRegular};
`;

type StatementProps = {
  onChange: (...args: Array<any>) => any;
  age?: string;
  hasLightMode?: boolean;
  children?: ReactNode;
  checkedBgColor?: string;
  style?: any;
};

export const StatementAccept = ({ style, onChange, age, hasLightMode, children, checkedBgColor }: StatementProps) => {
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const tintTrueColor = checkedBgColor ? checkedBgColor : hasLightMode ? colors.white : colors.blackBlue;

  const handleChange = (v) => {
    setToggleCheckBox(v);
  };

  useEffect(() => {
    onChange(toggleCheckBox);
  }, [toggleCheckBox]);
  return (
    <CheckContainer onPress={() => setToggleCheckBox(!toggleCheckBox)} style={style}>
      <CheckBox
        testID="statement-accept-checkbox"
        onCheckColor={hasLightMode ? colors.white : colors.blackBlue}
        tintColor={hasLightMode ? colors.white : colors.blackBlue}
        onTintColor={hasLightMode ? colors.white : colors.blackBlue}
        boxType="square"
        lineWidth={1}
        animationDuration={0}
        disabled={false}
        value={toggleCheckBox}
        onValueChange={handleChange}
        tintColors={{
          true: tintTrueColor,
          false: hasLightMode ? colors.white : colors.blackBlue,
        }}
      />
      <Description $hasLightMode={hasLightMode}>
        {children ? (
          children
        ) : (
          <>
            I am {age || '13'} years of age or older and agree to the ZEBEDEE{' '}
            <Link onPress={() => goToUrl(ZBD_TERMS)}>Terms & Conditions</Link> as well as ZBD's{' '}
            <Link onPress={() => goToUrl(ZBD_PRIVACY)}>Global Privacy Policy</Link>
          </>
        )}
      </Description>
    </CheckContainer>
  );
};
