/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { useSelector } from 'react-redux';
import React, { useMemo, useRef } from 'react';
import { View, ActivityIndicator, TextInput } from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import styled from 'styled-components/native';

// Components
import { spacing, typo, colors } from '../../theme';

// Constants
import { EMAIL_REGEX } from '../../constants/regex';
import { ICONS } from '../../constants/icons';

// Utils
import { handleAtSign } from '../../utils/lightning-address';

// Selectors
import { selectTheme } from '../../selectors/theme';

// Actions
import { fetchLightningAddress } from '../../actions/lightning-address';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const GamertagStatus = styled.View`
  align-items: center;
  flex-direction: row;
  padding-top: 9px;
`;

const GamerTagInputWrapper = styled.View`
  border: 1px solid ${colors.neutralBorderDark};
  opacity: ${({ $isDisabled }) => ($isDisabled ? 0.5 : 1)};
  border-radius: 4px;
  display: flex;
  flex-direction: row;
`;

const GamerTagInputAddon = styled.View`
  background-color: ${colors.darkishGray};
  color: ${colors.offWhite3};
  font-weight: 800;
  font-family: ${typo.main.whyteBold};
  padding: 14px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const GamerTagInputAddonSuffix = styled.Text`
  color: ${colors.offWhite};
  margin-right: 13px;
  font-size: 12px;
  font-weight: 800;
  font-family: ${typo.main.whyteBold};
`;

const GamerTagHelperText = styled.Text`
  color: ${colors.darkGray3};
  font-size: 10px;
  font-weight: 700;
  font-family: ${typo.main.whyteRegular};
  line-height: 12px;
`;

const CustomIndicatorWrapper = styled.View`
  height: 100%;
  padding: ${spacing.base * 2}px;
`;

type Props = {
  state: Record<string, any>;
  setState: (...args: Array<any>) => any;
  addr: string;
  domain: string;
  InputElement?: TextInput;
  isDisabled?: boolean;
  hideDomain?: boolean;
  placeholder?: string;
  isCashApp?: boolean;
};

export function LNAddressCheck({
  state,
  setState,
  addr,
  domain,
  InputElement = TextInput as any,
  isDisabled = false,
  hideDomain = false,
  placeholder = 'Lightning Address',
  isCashApp = false,
}: Props) {
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);
  const timerRef = useRef();
  const GamerTagInputText = useMemo(
    () => styled(InputElement)`
      flex: 1;
      padding: 13px 15px;
      font-size: 16px;
      font-family: ${typo.main.whyteRegular};
      font-weight: 700;
      color: ${theme.colors.textPrimary};
    `,
    [theme]
  );

  const fetchUsernameAvailability = async (value: string) => {
    if (addr === value) {
      return setState((prevState) => ({ ...prevState, isCurrentLNAddress: true }));
    }

    const res = await dispatch(fetchLightningAddress(`${value}${domain ? handleAtSign(domain) : ''}`));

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

  const handleChangeText = (value: string) => {
    if (value === addr)
      return setState((prevState) => ({
        ...prevState,
        addr: value,
        isLoading: false,
        isAvailable: true,
        isCurrentLNAddress: true,
      }));

    if (!value) {
      return setState((prevState) => ({
        ...prevState,
        addr: '',
        isLoading: false,
        isAvailable: false,
        isCurrentLNAddress: false,
        error: 'Cannot be empty.',
      }));
    }

    if (state.error) {
      setState((prevState) => ({ ...prevState, error: null }));
    }

    const noSpacesValue = value.trim().split(' ').join('');
    const regexCleanedValue = domain ? noSpacesValue.replace(/[^a-z0-9_]/gi, '') : noSpacesValue;
    // Clear timer
    if (timerRef.current) clearTimeout(timerRef.current);
    Object.assign(timerRef, {
      current: null,
    });
    setState((prevState) => ({ ...prevState, isLoading: true, addr: regexCleanedValue }));
    const timeout = setTimeout(() => fetchUsernameAvailability(value), 750);
    Object.assign(timerRef, {
      current: timeout,
    });
    if (!EMAIL_REGEX.test(`value${domain || ''}`))
      setState((prevState) => ({ ...prevState, error: 'Wrong Lightning Address format' }));
  };

  return (
    <View>
      <GamerTagInputWrapper $isDisabled={isDisabled}>
        <GamerTagInputText
          $theme={theme}
          editable={!isDisabled}
          value={state.addr}
          autoCapitalize="none"
          placeholder={placeholder}
          keyboardType="ascii-capable"
          onChangeText={handleChangeText}
          placeholderTextColor={colors.darkGray3}
        />
        {domain && !hideDomain ? (
          <GamerTagInputAddon>
            <GamerTagInputAddonSuffix>{domain}</GamerTagInputAddonSuffix>
            {state.addr !== '' && (
              <View>
                {state.isLoading && <ActivityIndicator size={16} color={colors.magicBlue} />}
                {!state.isLoading &&
                  (state.isAvailable ? (
                    <FontAwesome5 size={16} name={ICONS.CHECK_CIRCLE} color={colors.green2} solid />
                  ) : (
                    <FontAwesome5 size={16} name={ICONS.TIMES_CIRCLE} color={colors.red} solid />
                  ))}
              </View>
            )}
          </GamerTagInputAddon>
        ) : (
          state.addr !== '' && (
            <CustomIndicatorWrapper>
              {state.isLoading && <ActivityIndicator size={16} color={colors.magicBlue} />}
              {!state.isLoading &&
                (state.isAvailable ? (
                  <FontAwesome5 size={16} name={ICONS.CHECK_CIRCLE} color={colors.green2} solid />
                ) : (
                  <FontAwesome5 size={16} name={ICONS.TIMES_CIRCLE} color={colors.red} solid />
                ))}
            </CustomIndicatorWrapper>
          )
        )}
      </GamerTagInputWrapper>
      <GamertagStatus>
        {state.error && state.error !== '' && !state.isLoading && (
          <GamerTagHelperText>{state.error}</GamerTagHelperText>
        )}
        {state.isLoading && !state.error ? (
          <GamerTagHelperText>Checking if address exists..</GamerTagHelperText>
        ) : (
          <>
            {!state.error && state.isAvailable && state.addr !== '' && (
              <GamerTagHelperText>
                {!state.isCurrentLNAddress ? 'Lightning Address valid' : 'Your current Lightning Address'}
              </GamerTagHelperText>
            )}
            {!state.isAvailable && (
              <GamerTagHelperText>{isCashApp ? '$Cashtag not found' : 'Address not found'}</GamerTagHelperText>
            )}
          </>
        )}
      </GamertagStatus>
    </View>
  );
}
