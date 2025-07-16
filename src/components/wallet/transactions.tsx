import React, { memo } from 'react';
import styled from 'styled-components/native';

// Components
import { CardLeftIcon, CardText, SmallCard } from './styled';

// Assets
import transactions from '../../assets/images/icon_transactions.png';

const Icon = styled(CardLeftIcon)`
  width: 25px;
  height: 25px;
`;

export const TransactionsComp = memo(
  ({ navigateTransactions }: { navigateTransactions: () => void }) => (
    <SmallCard $row onPress={navigateTransactions}>
      <Icon source={transactions} />
      <CardText $small $noMargin>
        Transactions
      </CardText>
    </SmallCard>
  ),
  (prevProps, nextProps) => prevProps.navigateTransactions === nextProps.navigateTransactions
);
