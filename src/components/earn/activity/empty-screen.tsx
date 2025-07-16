import React, { ReactNode } from 'react';
import styled from 'styled-components/native';

// Constants
import { spacing, typo } from '../../../theme';

// Components
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { Button } from '../../atoms/button';

// Types
import { ButtonTypes } from '../../../types/components/atoms/button';

const EmptyWrapper = styled.View`
  align-items: center;
  gap: ${spacing.base}px;
  margin: 10px ${spacing.base * 6}px 0;
`;

const EmptyViewTitle = styled(PrimaryLabel)`
  text-align: center;
  font-size: 29px;
  line-height: 32px;
`;

const EmptyViewDescription = styled(PrimaryLabel)`
  text-align: center;
  font-size: ${typo.size.regular}px;
  margin-bottom: ${spacing.base}px;
`;

export const EarnActivityEmptyScreen = ({
  title,
  description,
  image,
  onClick,
  buttonLabel,
}: {
  title: string;
  description: string | ReactNode;
  image: ReactNode;
  onClick: () => void;
  buttonLabel: string;
}) => (
  <EmptyWrapper>
    {image}
    <EmptyViewTitle>{title}</EmptyViewTitle>
    <EmptyViewDescription>{description}</EmptyViewDescription>
    <Button type={ButtonTypes.MAGIC_BLUE_BUTTON} onPress={onClick} label={buttonLabel} />
  </EmptyWrapper>
);
