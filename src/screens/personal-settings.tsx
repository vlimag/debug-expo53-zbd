/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import styled from 'styled-components/native';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ScrollView, View, Text, TextInput, StyleSheet } from 'react-native';

// Components
import { BottomActions } from '../components/bottom-actions';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';
import { IdVerificationBoxContainer } from '../containers/id-verification';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Utils
import { zebe } from '../utils/zebe';
import { alert } from '../utils/alert';
import { toastSuccess } from '../utils/toast';
import { getHasUserRequestedDeletion } from '../utils/user';
import { goBack, navigate } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Actions
import { fetchIdVerificationStatus } from '../actions/id-verification';
import { patchUser } from '../actions/patch-user';
import { deleteUser } from '../actions/delete-user';
import { requestDeletionEvent } from '../actions/mixpanel-specifics';

// Selectors
import { selectTheme } from '../selectors/theme';
import { selectAccount } from '../selectors/account';
import { selectWalletBalance } from '../selectors/wallet';

// Constants
import { SUPPORT_MENU } from '../constants/routes';
import { colors, vars, typo, spacing } from '../theme';
import { ICONS } from '../constants/icons';
import { PERSONAL_SETTINGS_SCREEN_WRAPPER_ID } from '../constants/tests';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { usePreferences } from '../hooks/query/usePreferences';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  content: {
    justifyContent: 'space-between',
  },
  input: {
    color: colors.black,
    fontSize: typo.size.regular,
    fontFamily: typo.main.regular,
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
    letterSpacing: typo.letterSpacing.looser,
  },
  header: {
    width: '100%',
    paddingTop: 30,
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  iconWrapper: {
    width: 50,
    height: 50,
    marginBottom: 10,
    alignItems: 'center',
    borderColor: colors.grayAlt,
    justifyContent: 'center',
    backgroundColor: colors.magicBlue,
    borderRadius: vars.borderRadius,
  },
  verifiedText: {
    top: 6,
    right: 0,
    fontSize: 12,
    opacity: 0.75,
    letterSpacing: typo.letterSpacing.looser,
    position: 'absolute',
    paddingTop: spacing.base,
    paddingBottom: spacing.base,
    fontFamily: typo.main.semiBold,
    paddingHorizontal: 3 * spacing.base,
  },
  emailAddressVerificationWrapper: {
    position: 'relative',
  },
  verifyTriggerWrapper: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  idVerificationWrapper: {
    paddingTop: 2 * spacing.base,
    paddingBottom: 4 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  idVerificationText: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.regular,
    lineHeight: 1.6 * typo.size.regular,
  },
  loaderProcessing: {
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    paddingVertical: 1.25 * spacing.base,
  },
});
const Btn = styled.TouchableOpacity`
  width: 100%;
  height: 70px;
`;

const DeletionText = styled.Text`
  flex: 1;
  align-items: center;
  justify-content: center;
  margin-top: 30px;
  text-align: center;
  font-size: 12px;
  font-weight: bold;
  font-family: ${typo.main.bold};
  margin-bottom: 20px;
  color: ${({ theme }) => theme.colors.neutralText};
`;

const ContactSupport = styled.Text`
  text-align: center;
  margin-top: 20px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const PersonalSettingsScreen = () => {
  const account = useSelector(selectAccount);
  const { data: accountData } = account;
  const theme = useSelector(selectTheme);
  const [hasChanged, setHasChanged] = useState(false);
  const { updateUserPreferences, preferences } = usePreferences();
  const [hasRequestedDeletion, setHasRequestedDeletion] = useState(false);
  const [name, setName] = useState(accountData.name || '');
  const [email] = useState(accountData.email || '');
  const dispatch = useAppDispatch();
  const balance = useSelector(selectWalletBalance);
  useAndroidBackButton();

  const handleHasRequestedDelation = async () => setHasRequestedDeletion(await getHasUserRequestedDeletion());

  useEffect(() => {
    dispatch(fetchIdVerificationStatus());
    handleHasRequestedDelation();
  }, []);

  const handleSubmitSaveSettings: (...args: Array<any>) => any = async () => {
    await zebe(
      dispatch(
        patchUser({
          userId: accountData.id,
          name,
        })
      )
    );
    setHasChanged(false);
    toastSuccess('Profile details updated!');
  };

  const handleChangeText: (...args: Array<any>) => any = (value: string) => {
    setHasChanged(true);
    setName(value);
  };

  const renderIdVerificationSection: (...args: Array<any>) => any = () => (
    <IdVerificationBoxContainer verifyMeLocation="Personal" />
  );

  const goToSupport = () => {
    navigate(SUPPORT_MENU);
  };

  const handleAccountStatus = () => (
    <>
      <SectionTitle label="Status" />
      <View style={{ backgroundColor: theme.colors.textInputBackground }}>
        <Text
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
            },
          ]}
        >
          {hasRequestedDeletion || preferences?.requested_account_deletion ? 'Pending Deletion' : 'Active'}
        </Text>
      </View>
      {!hasRequestedDeletion && !preferences?.requested_account_deletion ? (
        <Btn onPress={handleDeleteAccount}>
          <DeletionText>Request account deletion</DeletionText>
        </Btn>
      ) : (
        <ContactSupport>
          {'If you have questions regading the status of your\naccount deletion, please '}
          <Text
            style={{
              textDecorationLine: 'underline',
            }}
            onPress={goToSupport}
          >
            contact support.
          </Text>
        </ContactSupport>
      )}
    </>
  );

  const renderContents: (...args: Array<any>) => any = () => {
    const {
      isFetching,
      data: { isEmailVerified, isIdVerified },
    } = account;
    return (
      <>
        <ScrollView
          testID={PERSONAL_SETTINGS_SCREEN_WRAPPER_ID}
          contentContainerStyle={[
            styles.content,
            {
              backgroundColor: theme.colors.personalSettingsBackground,
            },
          ]}
        >
          <TopPadding />
          <SectionTitle label="Name" />
          <View style={{ backgroundColor: theme.colors.textInputBackground }}>
            <TextInput
              onChangeText={(value) => handleChangeText(value)}
              value={name}
              style={[
                styles.input,
                {
                  color: isIdVerified ? theme.colors.textInputPlaceholder : theme.colors.textInputText,
                },
              ]}
              placeholderTextColor={theme.colors.textInputPlaceholder}
              placeholder={'Your Name'}
              editable={!isIdVerified}
              selectTextOnFocus={!isIdVerified}
            />
          </View>
          <View style={styles.emailAddressVerificationWrapper}>
            <SectionTitle label="Email" />
            <Text
              style={[
                styles.verifiedText,
                {
                  color: isEmailVerified ? theme.colors.emailVerificationValid : theme.colors.emailVerificationInvalid,
                },
              ]}
            >
              {isEmailVerified ? 'Verified' : 'Unverified'}
            </Text>
          </View>
          <View style={{ backgroundColor: theme.colors.textInputBackground }}>
            {/* Cannot edit email address */}
            <TextInput
              value={email}
              editable={false}
              onChangeText={() => {}}
              placeholder="username@email.com"
              style={[
                styles.input,
                {
                  color: theme.colors.textPrimary,
                },
              ]}
              placeholderTextColor={theme.colors.textInputPlaceholder}
            />
          </View>
          {renderIdVerificationSection()}
          {handleAccountStatus()}
        </ScrollView>
        <BottomActions
          isFixed
          buttonOneLabel="Save"
          buttonOneType={ButtonTypes.MAGIC_BLUE_BUTTON}
          buttonOneIsLoading={isFetching}
          buttonOneIsDisabled={!hasChanged}
          buttonOneIcon={ICONS.CHECK_CIRCLE}
          buttonOneOnPress={handleSubmitSaveSettings}
        />
      </>
    );
  };

  const handleDeleteAccount: (...args: Array<any>) => any = (): void => {
    alert({
      title: 'Are You Sure?',
      description:
        'You are about to request the deletion of all data associated with this ZBD account. Any leftover funds in the account will be lost. This is an irreversible action.',
      options: {
        cancelable: true,
      },
      actions: [
        {
          text: 'Confirm',
          onPress: () => {
            dispatch(deleteUser());
            setHasRequestedDeletion(true);
            updateUserPreferences({
              requestAccountDeletion: true,
            });
            dispatch(
              requestDeletionEvent({
                walletBalanceSats: balance / 1000,
              })
            );
          },
        },
        {
          text: 'Cancel',
        },
      ],
    });
  };

  const close: (...args: Array<any>) => any = () => goBack();

  return (
    <ScreenWrapperContainer
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.personalSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title="Personal"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={close}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      {renderContents()}
    </ScreenWrapperContainer>
  );
};
