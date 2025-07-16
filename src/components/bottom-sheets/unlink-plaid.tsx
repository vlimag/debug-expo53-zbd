import React from 'react';
import styled, { useTheme } from 'styled-components/native';

// Constants
import { typo, colors, spacing } from '../../theme';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { DANGER_BUTTON } from '../../constants/buttons';
import { DARK_THEME } from '../../constants/themes';

// Components
import { Icon } from '../icon';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';
import { Button } from '../atoms/button';

// Utils
import { addPlural } from '../../utils/string';

// Hooks
import { usePlaidUnlinkAccount } from '../../hooks/query/plaid/usePlaidUnlinkAccount';

// Types
import { LinkedBankType, LinkedBankAccountType } from '../../types/plaid/account';

const MainWrapper = styled.View`
  padding: 44px 42px 36px 42px;
  background-color: ${({ theme }) => theme.colors.walletCards};
  border-radius: 20px;
  height: 480px;
  gap: ${spacing.base * 3}px;
`;

const TitleWrapper = styled.View`
  position: relative;
  margin: 0 auto;
  margin-bottom: 18px;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
  font-family: ${typo.main.regular};
  text-align: center;
  color: ${({ theme }) => theme.colors.feedbackText};
  position: relative;
`;

const WarningText = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  text-align: center;
`;

const AccountWrapper = styled.View`
  flex-flow: row;
  gap: ${spacing.base * 2}px;
  align-items: center;
  justify-content: center;
`;

const BankAccountsWrapper = styled.View`
  gap: ${spacing.base}px;
`;

const AccountTitle = styled(PrimaryLabel)`
  text-transform: capitalize;
`;

const IconWrapper = styled.View`
  height: 36px;
  width: 36px;
  justify-content: center;
  align-items: center;
  background: ${({ theme }) => (theme.type === DARK_THEME ? colors.white : colors.dark)};
  border-radius: 36px;
`;

const BankTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

const BankDetails = styled.View`
  justify-content: center;
  align-items: center;
  gap: ${spacing.base}px;
`;

const BankAccount = ({ account }: { account: LinkedBankAccountType }) => (
  <AccountWrapper>
    <AccountTitle>{`${account.subtype} • ${account.mask}`}</AccountTitle>
  </AccountWrapper>
);

export const UnlinkPlaidSheet = ({ bank }: { bank: LinkedBankType }) => {
  const { institution, accessTokenId } = bank;
  const { unlink, isLoading } = usePlaidUnlinkAccount({ accessTokenId });
  const theme = useTheme();

  return (
    <MainWrapper>
      <TitleWrapper>
        <Title>Unlink a Card or Account</Title>
      </TitleWrapper>
      <BankDetails>
        <IconWrapper>
          <Icon
            size={18}
            color={theme.type === DARK_THEME ? colors.offBlack4 : colors.white}
            name={ICONS.RMX_BANK_LINE}
            type={REMIX}
          />
        </IconWrapper>
        {institution.name && <BankTitle>{institution.name}</BankTitle>}
        <BankAccountsWrapper>
          {institution.accounts.slice(0, 3).map((account: LinkedBankAccountType) => (
            <BankAccount key={account.id} account={account} />
          ))}
          {institution.accounts.length > 3 && (
            <AccountWrapper>
              <PrimaryLabel>
                and {institution.accounts.length - 3} more {addPlural('account', institution.accounts.length - 3)}
              </PrimaryLabel>
            </AccountWrapper>
          )}
        </BankAccountsWrapper>
      </BankDetails>
      <WarningText>Warning: this will permanently unlink these cards/accounts from ZBD.</WarningText>
      <Button type={DANGER_BUTTON} onPress={unlink} isLoading={isLoading} label="Unlink" />
    </MainWrapper>
  );
};
