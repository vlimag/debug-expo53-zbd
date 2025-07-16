/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Components
import { Button } from '../atoms/button';
import { LNAddressCheck } from './ln-address-check';

// Constants
import { spacing, typo } from '../../theme';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { PATCH_OP } from '../../constants/account-linking';

// Redux
import { fetchLightningAddress } from '../../actions/lightning-address';
import { linkUserAddress } from '../../actions/account-linking';
import { clearBottomSheet } from '../../actions/in-app-bottom-sheet';
import { selectLinkedAccounts } from '../../selectors/linked-accounts';

// Utils
import { toastSuccess } from '../../utils/toast';
import { isIphoneX } from '../../utils/iphone-x';
import { handleAtSign } from '../../utils/lightning-address';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { useScreen } from '../../hooks/useScreen';

const ActionsWrapper = styled.View`
  width: 100%;
  height: 60px;
  align-items: center;
  margin-bottom: 25px;
  margin-top: ${spacing.base * 2}px;
  padding: 0 20px ${isIphoneX() ? 5 : 0}px 20px;
`;

const TitleSection = styled.View`
  margin: ${spacing.base * 2}px 0;
`;

const TitleText = styled.Text`
  font-size: 32px;
  font-family: ${typo.main.whyteSuper};
  line-height: 36px;
  padding-left: 58px;
  padding-right: 58px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CheckContainer = styled.View`
  padding: 0 ${spacing.base * 3}px;
`;

type Props = {
  title: string;
  addr: string;
  domain?: string;
  addrId?: string;
  actionLabel?: string;
};

type State = {
  error?: string;
  currentLNAddress: string;
  isLoading?: Boolean;
  isAvailable: Boolean;
  isCurrentLNAddress: Boolean;
  addr?: string;
};

export function ChangeLNAddr({ title, addr, domain, addrId, actionLabel }: Props) {
  const { screenWidth } = useScreen();
  const dispatch = useAppDispatch();
  const linkedAccounts = useSelector(selectLinkedAccounts);

  const getInitialState = (): State => {
    return {
      error: null,
      currentLNAddress: addr,
      isLoading: false,
      isAvailable: true,
      isCurrentLNAddress: false,
      addr,
    };
  };

  const [state, setState] = useState<State>(getInitialState());

  const fetchAddressAvailability = async (value: string) => {
    // If isAlready lnAddress
    if (addr === value) {
      return setState((prevState) => ({ ...prevState, isCurrentLNAddress: true }));
    }

    const res = await dispatch(fetchLightningAddress(`${value}${handleAtSign(domain)}`));

    if (res) {
      setState((prevState) => ({
        ...prevState,
        error: null,
        isLoading: false,
        isAvailable: true,
        isCurrentLNAddress: false,
      }));
    } else {
      setState((prevState) => ({
        ...prevState,
        error: null,
        isLoading: false,
        isAvailable: false,
        isCurrentLNAddress: false,
      }));
    }
  };

  useEffect(() => {
    fetchAddressAvailability(state.addr);
  }, []);

  const handleSubmit = async () => {
    const res = await dispatch(
      linkUserAddress({
        lnAddressId: addrId,
        lnAddress: `${state.addr}${handleAtSign(domain)}`,
        operation: PATCH_OP,
      })
    );

    if (res) {
      toastSuccess('Your Lightning Address has been updated!');
      dispatch(clearBottomSheet());
    }
  };

  return (
    <React.Fragment>
      <TitleSection>
        <TitleText>{title || '---'}</TitleText>
      </TitleSection>
      <CheckContainer>
        <LNAddressCheck state={state} setState={setState} addr={addr} domain={domain} />
      </CheckContainer>
      <ActionsWrapper>
        <Button
          isFluid
          label={actionLabel || 'Next'}
          CustomTouchable={TouchableOpacity}
          type={PRIMARY_BUTTON}
          style={{
            width: screenWidth - spacing.base * 6,
          }}
          isLoading={linkedAccounts?.isLinkingAccount}
          onPress={handleSubmit}
          isDisabled={!state.isAvailable || state.isLoading || state.error || state.isCurrentLNAddress}
        />
      </ActionsWrapper>
    </React.Fragment>
  );
}
