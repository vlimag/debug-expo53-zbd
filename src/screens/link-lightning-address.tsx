/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Libraries
import React, { useRef, useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { ScrollView } from 'react-native-gesture-handler';
import { Platform, KeyboardAvoidingView } from 'react-native';
import { SelectList } from 'react-native-dropdown-select-list';

// Components
import { Icon } from '../components/icon';
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { LNAddressCheck } from '../components/cash-out/ln-address-check';

// Utils
import { handleAtSign } from '../utils/lightning-address';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack } from '../router/navigation-service';

// Redux
import { selectTheme } from '../selectors/theme';
import { selectLinkedAccounts } from '../selectors/linked-accounts';
import { linkUserAddress } from '../actions/account-linking';

// Constants
import { spacing, typo, vars } from '../theme';
import { ICONS } from '../constants/icons';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { PLATFORM_IOS } from '../constants/platform';
import { HUBDB_PROVIDER_DOMAIN, HUBDB_PROVIDER_LOGO, HUBDB_PROVIDER_NAME } from '../constants/cash-out';
import images from '../theme/images';
import { LINK_LIGHTNING_ADDR_WRAPPER_ID } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const ScrollViewWrapper = styled(ScrollView)``;

const Logo = styled.Image`
  width: 90px;
  height: 90px;
  border-radius: 100px;
  margin: ${spacing.base * 3}px 0;
`;

const TitleContainer = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${Platform.OS === PLATFORM_IOS ? 0 : spacing.base * 2}px;
`;

const Title = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.medium2}px;
  text-align: center;
  margin-right: ${spacing.base / 2}px;
`;

const BottomContainer = styled.View`
  width: 100%;
  padding: ${spacing.base * 3}px;
  margin-top: ${spacing.base * 3}px;
  background-color: ${({ theme }) => theme.colors.listItemBackground};
`;

const scrollViewStyles = {
  alignItems: 'center',
  width: '100%',
};
const CheckContainer = styled.View`
  padding: ${spacing.base * 3}px 0 0;
`;

export const LinkLightningAddressScreen = () => {
  const dispatch = useAppDispatch();
  const inputRef = useRef(null);
  const theme = useSelector(selectTheme);
  const linkedAccounts = useSelector(selectLinkedAccounts);
  const linkedAccountsFiltered = linkedAccounts.lightningProvidersTable.filter((el) => el.values[HUBDB_PROVIDER_NAME]);

  const getInitialState = () => {
    return {
      error: null,
      currentGamertag: '',
      isLoading: false,
      isAvailable: true,
      isCurrentGamerTag: false,
      addr: '',
    };
  };

  const [state, setState] = useState(getInitialState());
  const [selected, setSelected] = useState(null);
  useAndroidBackButton();
  const dropdownData = [
    {
      label: 'Custom Lightning Address',
      value: {
        isCustom: true,
      },
    },
    ...linkedAccountsFiltered
      .sort((a, b) => a.values.rank - b.values.rank)
      .map((el) => ({
        label: el.values[HUBDB_PROVIDER_NAME],
        value: el.values,
      })),
  ];
  const formattedDropDown = dropdownData.map((el, index) => ({
    key: index,
    value: el.label,
    rank: el.rank,
  }));

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer leftIconOnPress={goBack} title="Link Lightning Address" leftIconName={ICONS.ARROW_LEFT} />
  );

  const handleLogo = () => {
    return (
      <Logo
        resizeMode="contain"
        source={
          selected?.value?.[HUBDB_PROVIDER_LOGO]?.url
            ? {
                uri: selected?.value?.[HUBDB_PROVIDER_LOGO]?.url,
              }
            : images.generalLNAddressLogo
        }
      />
    );
  };

  const handleChange = (value) => {
    setSelected(dropdownData.find((el) => el.label === value));
    setState((prev) => ({ ...prev, addr: '' }));
    inputRef?.current?.clear?.();
  };

  const handleLink = () => {
    const auxDomain = selected?.value?.[HUBDB_PROVIDER_DOMAIN] || '';
    dispatch(
      linkUserAddress({
        lnAddress: `${state.addr}${handleAtSign(auxDomain)}`,
      })
    );
  };

  return (
    <ScreenWrapperContainer theme={theme}>
      {renderNavBar()}
      <KeyboardAvoidingView
        behavior={Platform.OS === PLATFORM_IOS ? 'padding' : 'height'}
        style={{
          flex: 1,
        }}
      >
        <ScrollViewWrapper contentContainerStyle={scrollViewStyles} testID={LINK_LIGHTNING_ADDR_WRAPPER_ID}>
          <TopPadding />
          {handleLogo()}
          <TitleContainer>
            <Title>Link {selected?.value?.[HUBDB_PROVIDER_NAME] || 'Lightning Address'}</Title>
          </TitleContainer>
          <BottomContainer>
            <SelectList
              setSelected={handleChange}
              placeholder="Select a Lightning Address provider"
              data={formattedDropDown}
              searchPlaceholder=""
              save="value"
              boxStyles={{
                borderRadius: vars.borderRadius / 2,
              }}
              searchicon={<Icon name={ICONS.SEARCH} color={theme.colors.textPrimary} size={16} />}
              closeicon={<Icon name={ICONS.CLOSE} color={theme.colors.textPrimary} size={16} />}
              arrowicon={<Icon name={ICONS.CHEVRON_DOWN} color={theme.colors.textPrimary} size={16} />}
              fontFamily={typo.main.whyteRegular}
              inputStyles={{
                color: theme.colors.textPrimary,
              }}
              dropdownTextStyles={{
                color: theme.colors.textPrimary,
              }}
              maxHeight={200}
            />
            <CheckContainer>
              <LNAddressCheck
                state={state}
                isDisabled={!selected}
                setState={setState}
                addr={state.addr}
                domain={selected?.value?.[HUBDB_PROVIDER_DOMAIN]}
              />
            </CheckContainer>
            <Button
              onPress={handleLink}
              label="Save"
              type={PRIMARY_BUTTON}
              isDisabled={
                !state.isAvailable || state.isLoading || state.error || state.isCurrentGamerTag || !state.addr
              }
              style={{
                marginTop: spacing.base * 3,
              }}
              isLoading={linkedAccounts.isLinkingAccount}
            />
          </BottomContainer>
        </ScrollViewWrapper>
      </KeyboardAvoidingView>
    </ScreenWrapperContainer>
  );
};
