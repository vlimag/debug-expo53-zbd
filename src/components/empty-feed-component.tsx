/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled, { DefaultTheme } from 'styled-components/native';

// Constants
import { spacing, typo } from '../theme';
import { TRANSPARENT_BUTTON } from '../constants/buttons';

// Components
import { Button } from './atoms/button';
import { PrimaryLabel } from './atoms/styled-atoms/styled';

const EmptyWrapper = styled.View`
  padding: ${spacing.base * 4}px;
  align-items: center;
  width: 100%;
`;

const EmptyLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
  font-family: ${typo.main.whyteSuper};
  text-transform: uppercase;
  text-align: center;
`;

const EmptyDesc = styled(PrimaryLabel)`
  font-size: ${typo.size.medium}px;
  margin-top: ${spacing.base}px;
  margin-bottom: ${spacing.base * 3}px;
  color: ${({ theme }) => theme.colors.neutralText};
  text-align: center;
`;

type Props = {
  showBtn?: boolean;
  theme: DefaultTheme;
  title?: string;
  desc?: string;
  buttonLabel?: string;
  buttonAction?: (...args: Array<any>) => any;
};

export const EmptyFeedComponent = ({
  showBtn,
  theme,
  title,
  desc,
  buttonLabel = 'Start Following',
  buttonAction = () => {},
}: Props) => (
  <EmptyWrapper>
    <EmptyLabel>{title || 'SOCIAL FEED'}</EmptyLabel>
    <EmptyDesc>{desc || 'The activities from general people\nwill be shown here'}</EmptyDesc>
    {showBtn && (
      <Button
        wrapperStyles={{
          borderColor: theme.colors.textPrimary,
          borderWidth: 1,
          height: 50,
          paddingVertical: 0,
          paddingHorizontal: 0,
          justifyContent: 'center',
        }}
        labelStyles={{
          color: theme.colors.textPrimary,
        }}
        onPress={buttonAction}
        label={buttonLabel}
        type={TRANSPARENT_BUTTON}
      />
    )}
  </EmptyWrapper>
);
