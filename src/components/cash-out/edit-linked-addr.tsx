/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Components
import { Icon } from '../icon';
import { Button } from '../atoms/button';
import { ChangeLNAddr } from './change-ln-addr';
import { DefaultHandler } from '../in-app-bottom-sheet/default-handle';

// Utils
import { loadBottomSheetComponent } from '../../actions/in-app-bottom-sheet';
import { getEmailDomain, getEmailUsername } from '../../utils/user';
import { navigate } from '../../router/navigation-service';
import { selectTheme } from '../../selectors/theme';

// Constants
import { ICONS } from '../../constants/icons';
import { spacing, typo } from '../../theme';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { CASH_OUT_RADIAL_ROUTE } from '../../constants/routes';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const TopWrapper = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-bottom: ${spacing.base * 2}px;
`;

const AddrLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.middle}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const EditContainer = styled.TouchableOpacity`
  padding: ${spacing.base}px 0;
`;

const EditLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.tiny}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const AddrWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const SetGamertagWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.bottomSheetBackgroundColor};
  height: 600px;
  padding-bottom: 30px;
`;

type Props = {
  userAddr: Record<string, any>;
  partner: Record<string, any>;
  disabled?: Boolean;
};

export const EditLinkedAddr = ({ userAddr, partner, disabled }: Props) => {
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);

  const handleEditPress = () =>
    dispatch(
      loadBottomSheetComponent({
        component: () => (
          <SetGamertagWrapper>
            <ChangeLNAddr
              title="EDIT ACCOUNT"
              addrId={userAddr?.id}
              addr={getEmailUsername(userAddr?.lnAddress)}
              domain={getEmailDomain(userAddr?.lnAddress)}
              actionLabel="Save"
            />
          </SetGamertagWrapper>
        ),
        customHeight: 320,
        customTopHandler: () => <DefaultHandler />,
      })
    );

  return (
    <>
      <TopWrapper>
        <AddrWrapper>
          <Icon
            style={{
              marginRight: 5,
            }}
            name={ICONS.USER}
            color={theme.colors.textPrimary}
            size={18}
          />
          <AddrLabel>{userAddr?.lnAddress || '---'}</AddrLabel>
        </AddrWrapper>
        {!disabled && (
          <EditContainer onPress={handleEditPress}>
            <EditLabel>Edit</EditLabel>
          </EditContainer>
        )}
      </TopWrapper>
      <Button
        type={PRIMARY_BUTTON}
        label="Withdraw"
        onPress={() =>
          navigate(CASH_OUT_RADIAL_ROUTE, {
            partner,
          })
        }
      />
    </>
  );
};
