import React from 'react';
import styled, { css } from 'styled-components/native';

const Wrapper = styled.View<{ $verticalSpace: number }>`
  ${({ $verticalSpace }) =>
    $verticalSpace &&
    css`
      height: ${$verticalSpace}px;
    `}
`;

type Props = {
  verticalSpace?: number;
};

export const Spacer = ({ verticalSpace = 8 }: Props) => <Wrapper $verticalSpace={verticalSpace} />;
