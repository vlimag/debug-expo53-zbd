/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback } from 'react';
import styled from 'styled-components/native';

// Components
import { Timer } from '../../screens/invoice-qr';

// Utils
import { navigate } from '../../router/navigation-service';

// Constants
import { typo, spacing, vars } from '../../theme';
import { HOME_ROUTE } from '../../constants/routes';
import { ValuesComp } from './deposit-success';

const CardWrapper = styled.View`
  width: 100%;
  height: 75px;
  align-items: center;
  flex-direction: row;
  padding: 0 ${spacing.base * 2}px;
  margin-top: ${spacing.base * 3}px;
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ theme }) => theme.colors.listItemBackground};
`;

const CardLeftWrapper = styled.View`
  flex: 3;
`;

const CardRightWrapper = styled.View`
  flex: 1;
  justify-content: center;
`;

const CardExpiresInLabel = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.neutralText};
`;

const CardExpiresInTime = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

type CardProps = {
  params: Record<string, any>;
  fiatValue: number;
  invoiceData: Record<string, any>;
};

export const CardComponent = ({ params, fiatValue, invoiceData }: CardProps) => {
  const Card = useCallback(
    () => (
      <CardWrapper>
        <CardLeftWrapper>
          <ValuesComp fiatValue={fiatValue} selectedValue={params?.selectedValue} />
        </CardLeftWrapper>
        <CardRightWrapper>
          <CardExpiresInLabel>Expires in</CardExpiresInLabel>
          {!!invoiceData?.invoiceExpiresAt && (
            <CardExpiresInTime>
              <Timer expiresAt={invoiceData?.invoiceExpiresAt} onExpire={() => navigate(HOME_ROUTE)} />
            </CardExpiresInTime>
          )}
        </CardRightWrapper>
      </CardWrapper>
    ),
    [params, fiatValue, invoiceData]
  );
  return <Card></Card>;
};
