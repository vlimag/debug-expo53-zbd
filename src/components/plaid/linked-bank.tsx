import React from 'react';
import styled, { useTheme } from 'styled-components/native';
import { StyleSheet } from 'react-native';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Actions
import { loadBottomSheetComponent } from '../../actions/in-app-bottom-sheet';

// Components
import { PrimaryLabel } from '../atoms/styled-atoms/styled';
import { Button } from '../atoms/button';
import { Icon } from '../icon';
import { UnlinkPlaidSheet } from '../bottom-sheets/unlink-plaid';

// Constants
import { TRANSPARENT_BUTTON } from '../../constants/buttons';
import { typo, spacing, colors } from '../../theme';
import { DARK_THEME } from '../../constants/themes';
import { ICONS, REMIX } from '../../constants/icons';

// Types
import { LinkedBankType, LinkedBankAccountType } from '../../types/plaid/account';

const Wrapper = styled.View`
  padding: ${spacing.base * 2}px ${spacing.base * 3}px;
  background: ${({ theme }) => (theme.type === DARK_THEME ? colors.offBlack4 : colors.white)};
  gap: 12px;
`;

const BankAccountsWrapper = styled.View`
  gap: ${spacing.base * 2}px;
`;

const AccountWrapper = styled.View`
  flex-flow: row;
  gap: ${spacing.base * 2}px;
  align-items: center;
`;

const BankTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.regular}px;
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

const buttonStyles = (theme) =>
  StyleSheet.create({
    wrapperStyles: {
      borderColor: theme.colors.textPrimary,
      borderWidth: 1,
      height: 24,
      width: 51,
      paddingVertical: 0,
      paddingHorizontal: 0,
      justifyContent: 'center',
      position: 'absolute',
      right: spacing.base * 3 + 15,
      top: spacing.base * 1.5,
    },
    labelStyles: {
      color: theme.colors.textPrimary,
      fontSize: typo.size.nano,
      lineHeight: typo.size.medium,
      fontFamily: typo.main.whyteBold,
    },
  });

const BankAccount = ({ account }: { account: LinkedBankAccountType }) => {
  const theme = useTheme();
  return (
    <AccountWrapper>
      <IconWrapper>
        <Icon
          size={18}
          color={theme.type === DARK_THEME ? colors.offBlack4 : colors.white}
          name={ICONS.RMX_BANK_LINE}
          type={REMIX}
        />
      </IconWrapper>
      <AccountTitle>{`${account.subtype} • ${account.mask}`}</AccountTitle>
    </AccountWrapper>
  );
};

export const LinkedBank = ({ bank }: { bank: LinkedBankType }) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const styles = buttonStyles(theme);
  const { institution } = bank;

  const unlinkPress = () => {
    dispatch(
      loadBottomSheetComponent({
        component: () => <UnlinkPlaidSheet bank={bank} />,
        customHeight: 450,
      })
    );
  };

  return (
    <Wrapper>
      {institution.name && <BankTitle>{institution.name}</BankTitle>}
      <Button
        type={TRANSPARENT_BUTTON}
        wrapperStyles={styles.wrapperStyles}
        labelStyles={styles.labelStyles}
        customBorderRadius={5}
        onPress={unlinkPress}
        iconSize={12}
        iconColor={colors.lime}
        label="Unlink"
      />
      <BankAccountsWrapper>
        {institution.accounts.map((account: LinkedBankAccountType) => (
          <BankAccount key={account.id} account={account} />
        ))}
      </BankAccountsWrapper>
    </Wrapper>
  );
};
