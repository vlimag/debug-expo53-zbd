/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, ActivityIndicator, TextInput } from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { Button } from '../atoms/button';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { GAMER_TAG_REGEX } from '../../constants/regex';
import { GAMERTAG_SUFFIX } from '../../constants/user';
import { LIGHT_THEME } from '../../constants/themes';
import { spacing, typo, colors, vars } from '../../theme';

// Utils
import { toastError, toastSuccess } from '../../utils/toast';
import { generateRandomUsername } from '../../utils/user';
import { wordHasWhiteSpace } from '../../utils/whitespace';

// Selectors
import { selectAccount } from '../../selectors/account';

// Actions
import { fetchUsernameAvailability as fetchUsernameAvailabilityAction } from '../../actions/fetch-username-availability';
import { patchUserGamerTag } from '../../actions/patch-user-gamertag';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Types
import { ButtonTypes } from '../../types/components/atoms/button';

const Wrapper = styled.View`
  flex: 1;
`;

const DetailsWrapper = styled.View`
  padding: 0 ${3 * spacing.base}px ${1.5 * spacing.base}px ${3 * spacing.base}px;
  flex: 1;
`;

const ActionsWrapper = styled.View`
  width: 100%;
  height: 60px;
  align-items: center;
  margin-bottom: 25px;
  margin-top: ${spacing.base * 4}px;
`;

const GamertagStatus = styled.View`
  align-items: center;
  flex-direction: row;
  padding-top: 9px;
`;

const TitleSection = styled.View`
  margin: 30px 0px 15px;
`;

const TitleText = styled.Text`
  font-size: 32px;
  font-family: ${typo.main.medium};
  line-height: 36px;
  padding-left: 58px;
  padding-right: 58px;
  text-align: center;
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const IconText = styled.Text`
  font-size: 20px;
  font-family: ${typo.main.whyteBold};
  color: ${colors.dark};
`;

const GamerTagInputWrapper = styled.View`
  border: 1px solid ${({ $theme }) => $theme.colors.inputBorder};
  border-radius: ${vars.borderRadius}px;
  display: flex;
  flex-direction: row;
`;

const GamerTagInputAddon = styled.View`
  background-color: ${({ $theme }) => ($theme.type === LIGHT_THEME ? colors.offWhite3 : '#242534')};
  color: ${colors.offWhite3};
  font-weight: 800;
  font-family: ${typo.main.whyteBold};
  width: 106px;
  padding: 14px;
  display: flex;
  flex-direction: row;
  align-items: center;
  border-top-right-radius: ${vars.borderRadius}px;
  border-bottom-right-radius: ${vars.borderRadius}px;
`;

const GamerTagInputAddonSuffix = styled(PrimaryLabel)`
  color: ${({ $theme }) => $theme.colors.textPrimary};
  margin-right: 13px;
  font-size: 12px;
  font-weight: 800;
  font-family: ${typo.main.whyteBold};
`;

const DescriptionSection = styled.View`
  margin-bottom: 30px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const DescriptionText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ $theme }) => ($theme.type === LIGHT_THEME ? colors.offBlack : colors.darkGray3)};
  text-align: ${({ $warning }) => ($warning ? 'left' : 'center')};
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  text-shadow: ${({ $theme }) => ($theme.type === LIGHT_THEME ? 'none' : '0px 4px 4px rgba(0, 0, 0, 0.25)')};
`;

const GamerTagHelperText = styled(PrimaryLabel)`
  color: ${({ $theme }) => ($theme.type === LIGHT_THEME ? colors.offBlack : colors.darkGray3)};
  font-size: 10px;
  font-weight: 700;
  line-height: 12px;
`;

const IconWrapper = styled.View`
  background-color: ${colors.lime};
  display: flex;
  justify-content: center;
  align-items: center;
  height: 30px;
  width: 30px;
  border-radius: 20px;
  margin-right: ${spacing.base * 2}px;
  border: 2px solid ${colors.dark};
`;

type Props = {
  title?: string;
  additionalAction?: (...args: Array<any>) => any;
  description?: string;
  warning: boolean;
  showToast: boolean;
  actionLabel: string;
};

type State = {
  error?: string;
  theme?: Record<string, any>;
  gamertag: string;
  isLoading: boolean;
  isAvailable: boolean;
  currentGamertag: string;
  unavailableReason: string;
  isCurrentGamerTag: boolean;
};

export function SetGamertag({ title, additionalAction, description, warning, showToast, actionLabel }: Props) {
  const { data: user, isFetching } = useSelector(selectAccount);

  const theme = useTheme();
  const dispatch = useAppDispatch();

  const getInitialState = (): State => {
    const initialGamertag = hasUsername ? user.username : generateRandomUsername(user);
    return {
      error: null,
      currentGamertag: initialGamertag,
      isLoading: false,
      isAvailable: true,
      unavailableReason: '',
      isCurrentGamerTag: false,
      gamertag: initialGamertag,
    };
  };

  const GamerTagInputText = useMemo(
    () => styled(TextInput)`
      flex: 1;
      padding: 9px 15px;
      font-size: 16px;
      font-weight: 700;
      color: ${({ $theme }) => $theme.colors.textPrimary};
    `,
    []
  );

  // For first time users, their email is used to create
  // an unique `username`. If they've changed this it means
  // they're not attempting to re-change their username
  const hasUsername = user.username !== user.email;
  const [state, setState] = useState<State>(getInitialState());
  const timerRef = useRef();

  const fetchUsernameAvailability = async (username: string) => {
    // If username/gamertag is already the user's own gamertag
    if (user.username === username) {
      return setState((prevState) => ({ ...prevState, isCurrentGamerTag: true }));
    }

    if (username.length < 3) {
      setState((prevState) => ({ ...prevState, isLoading: false, error: 'Needs 3 or more characters' }));
      return;
    }

    if (username.length > 30) {
      setState((prevState) => ({ ...prevState, isLoading: false, error: 'Needs 30 or less characters' }));
      return;
    }

    const res = await dispatch(fetchUsernameAvailabilityAction(username));

    if (res.available) {
      setState((prevState) => ({
        ...prevState,
        error: null,
        isLoading: false,
        isAvailable: true,
        isCurrentGamerTag: false,
        unavailableReason: res.reason,
      }));
    } else {
      setState((prevState) => ({
        ...prevState,
        error: null,
        isLoading: false,
        isAvailable: false,
        isCurrentGamerTag: false,
        unavailableReason: res.reason,
      }));
    }
  };

  useEffect(() => {
    fetchUsernameAvailability(state.gamertag);
  }, []);

  const handleChangeText = (value: string) => {
    if (value === user.username)
      return setState((prevState) => ({
        ...prevState,
        gamertag: value,
        isLoading: false,
        isAvailable: true,
        isCurrentGamerTag: true,
      }));

    if (!value || value === '') {
      return setState((prevState) => ({
        ...prevState,
        gamertag: '',
        isLoading: false,
        isAvailable: false,
        isCurrentGamerTag: false,
        error: 'Cannot be empty.',
      }));
    }

    if (!GAMER_TAG_REGEX.test(value)) {
      setState((prevState) => ({ ...prevState, error: 'Alphanumeric characters only.' }));
    } else {
      if (state.error) {
        setState((prevState) => ({ ...prevState, error: null }));
      }

      const noSpacesValue = value.trim().split(' ').join('');
      const regexCleanedValue = noSpacesValue.replace(/[^a-z0-9_]/gi, '');
      // Clear timer
      if (timerRef.current) clearTimeout(timerRef.current);
      Object.assign(timerRef, {
        current: null,
      });
      setState((prevState) => ({ ...prevState, isLoading: true, gamertag: regexCleanedValue }));
      const timeout = setTimeout(() => fetchUsernameAvailability(value), 750);
      Object.assign(timerRef, {
        current: timeout,
      });
    }
  };

  const handleSubmit = async () => {
    if (wordHasWhiteSpace(state.gamertag)) {
      toastError('GamerTag can not have whitespaces.');
      return false;
    }

    const res = await dispatch(patchUserGamerTag(state.gamertag));
    if (showToast && res) {
      if (res.success) {
        toastSuccess('Your Gamertag has been updated!');
        return;
      }
      if (!res.success) {
        if (res.message === 'Too many requests.') {
          toastError('You may only change your gamertag once every 24 hours. Please try again later.');
          return;
        }
        toastError(res.message);
      }
    }
  };

  return (
    <Wrapper>
      <TitleSection>
        <TitleText $theme={theme}>{title || 'CHOOSE YOUR GAMERTAG'}</TitleText>
      </TitleSection>

      <DetailsWrapper>
        <DescriptionSection>
          {warning && (
            <IconWrapper>
              <IconText>!</IconText>
            </IconWrapper>
          )}
          <DescriptionText $theme={theme} $warning={warning}>
            {description || ''}
          </DescriptionText>
        </DescriptionSection>
        <View>
          <GamerTagInputWrapper $theme={theme}>
            <GamerTagInputText
              $theme={theme}
              value={state.gamertag}
              autoCapitalize="none"
              placeholder="gamertag"
              keyboardType="ascii-capable"
              onChangeText={handleChangeText}
              placeholderTextColor={colors.darkGray3}
            />
            <GamerTagInputAddon $theme={theme}>
              <GamerTagInputAddonSuffix $theme={theme}>{GAMERTAG_SUFFIX}</GamerTagInputAddonSuffix>
              <View>
                {state.isLoading && <ActivityIndicator size={16} color={colors.magicBlue} />}
                {!state.isLoading &&
                  (!state.error ? (
                    <FontAwesome5 size={14} name="check-circle" color={colors.magicBlue} solid />
                  ) : (
                    <FontAwesome5 size={16} name="times-circle" color={colors.red} solid />
                  ))}
              </View>
            </GamerTagInputAddon>
          </GamerTagInputWrapper>
          <GamertagStatus>
            {state.error && state.error !== '' && !state.isLoading && (
              <GamerTagHelperText $theme={theme}>{state.error}</GamerTagHelperText>
            )}
            {state.isLoading && !state.error ? (
              <GamerTagHelperText $theme={theme}>Checking Gamertag Availability..</GamerTagHelperText>
            ) : (
              <>
                {!state.error && state.isAvailable && (
                  <GamerTagHelperText $theme={theme}>
                    {!state.isCurrentGamerTag ? 'Gamertag Available' : 'Your current Gamertag'}
                  </GamerTagHelperText>
                )}
                {!state.error &&
                  !state.isAvailable &&
                  (state.unavailableReason === 'reserved' ? (
                    <GamerTagHelperText $theme={theme}>Reserved gamertag</GamerTagHelperText>
                  ) : (
                    <GamerTagHelperText $theme={theme}>Already in use</GamerTagHelperText>
                  ))}
              </>
            )}
          </GamertagStatus>
        </View>
        <ActionsWrapper>
          <Button
            isFluid
            label={actionLabel || 'Next'}
            type={ButtonTypes.MAGIC_BLUE_BUTTON}
            isLoading={isFetching}
            onPress={() => {
              handleSubmit();
              additionalAction?.();
            }}
            isDisabled={!state.isAvailable || state.isLoading || state.error || state.isCurrentGamerTag}
          />
        </ActionsWrapper>
      </DetailsWrapper>
    </Wrapper>
  );
}
