import React, { ReactNode } from 'react';
import styled from 'styled-components/native';

// Components
import { PrimaryLabel } from '../atoms/styled-atoms/styled';
import { Button } from '../atoms/button';

// Assets
import closed from '../../assets/images/earn/closed.png';

// Constants
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { spacing, vars } from '../../theme';

const Wrapper = styled.View`
  flex: 1;
`;

const Disabled = styled.View`
  background-color: ${({ theme }) => theme.colors.background7};
  padding: 20px;
  margin: 0 20px;
  border-radius: ${vars.borderRadius}px;
  gap: ${spacing.base * 2}px;
`;

const DisabledLabel = styled.View`
  padding-left: 60px;
  gap: ${spacing.base}px;
`;

const DisabledTitle = styled(PrimaryLabel)`
  font-size: 22px;
  line-height: 28px;
`;

const DisabledDescription = styled(PrimaryLabel)`
  font-size: 14px;
`;

const ClosedImage = styled.Image`
  width: 43px;
  height: 41px;
  position: absolute;
  top: 0;
  left: 20px;
`;

type Props = {
  description: ReactNode;
  bottomNode?: ReactNode;
  btnOnPress: () => void;
  btnLabel: string;
  title: string;
  btnLoading?: boolean;
  isDisabled?: boolean;
};

export const OutOfOrderCard = ({
  description,
  bottomNode,
  btnOnPress,
  btnLabel,
  title,
  btnLoading,
  isDisabled = false,
}: Props) => {
  return (
    <Wrapper>
      <Disabled>
        <ClosedImage source={closed} />
        <DisabledLabel>
          <DisabledTitle>{title}</DisabledTitle>
          <DisabledDescription>{description}</DisabledDescription>
        </DisabledLabel>
        <Button
          isDisabled={isDisabled}
          type={PRIMARY_BUTTON}
          onPress={btnOnPress}
          label={btnLabel}
          isLoading={btnLoading}
        ></Button>
      </Disabled>
      {bottomNode}
    </Wrapper>
  );
};
