/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { AuthNavbar } from './auth-navbar';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { TopPadding } from '../../components/atoms/top-padding';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { Button } from '../../components/atoms/button';
import { Icon } from '../../components/icon';
import DiscordIcon from '../../components/svg/discord-icon';
import BitstampLogo from '../../components/svg/bitstamp-icon';
import GoogleIcon from '../../components/svg/google-icon';
import AppleIcon from '../../components/svg/apple-icon';

// Constants
import { colors, spacing, typo, vars } from '../../theme';
import { goBack, navigate } from '../../router/navigation-service';
import { AUTH_HOME_ROUTE, FORBIDDEN_REGION_ROUTE, SIGNUP_FORM_ROUTE, WEB_VIEW_ROUTE } from '../../constants/routes';
import { APPLE_TYPE, BITSTAMP_TYPE, DISCORD_TYPE, EMAIL_TYPE, GOOGLE_TYPE } from '../../constants/auth';
import { TERMS_AND_CONDITIONS_BTN_ID } from '../../constants/tests';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { ICONS } from '../../constants/icons';
import { DISCLOSURES_LINKS_MAP } from '../../constants/compliance';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Analytics
import { trackSignUpTerms } from '../../analytics/mixpanel/events';

// Actions
import { oauth } from '../../actions/oauth';

// Types
import { OAUTH_TYPE } from '../../types/account/oauth';

// Utils
import { toastError } from '../../utils/toast';
import { filterAuthDisclosureIds } from '../../utils/compliance';

// Selectors
import { selectIsFetchingDisclosures, selectAuthDisclosures, selectTermsError } from '../../selectors/compliance';

const Wrapper = styled.View`
  flex: 1;
  padding: ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const InnerWrapper = styled.View`
  flex: 1;
  justify-content: space-between;
`;

const Header = styled(PrimaryLabel)`
  font-size: ${typo.size.large2}px;
  color: ${colors.blackBlue};
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

const TermsItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${colors.white};
  padding: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius * 2}px;
  margin-bottom: ${spacing.base}px;
`;

const BottomDesc = styled(PrimaryLabel)`
  color: ${colors.blackBlue};
  text-align: center;
  margin-bottom: ${spacing.base * 3.5}px;
`;

const TermsLabel = styled(PrimaryLabel)`
  color: ${colors.blackBlue};
  font-size: ${typo.size.small}px;
`;

type Props = {
  route: {
    params: {
      provider: OAUTH_TYPE | 'email';
      isLogin?: boolean;
    };
  };
};

export const TermsAndConditionsScreen = ({ route }: Props) => {
  const dispatch = useAppDispatch();
  const { provider, isLogin } = route.params || {};

  const authDisclosures = useSelector(selectAuthDisclosures);
  const isFetchingDisclosurses = useSelector(selectIsFetchingDisclosures);
  const errorCode = useSelector(selectTermsError);
  const disclosureIds = filterAuthDisclosureIds(authDisclosures);

  useEffect(() => {
    if (errorCode) {
      if (errorCode === 439) {
        navigate(FORBIDDEN_REGION_ROUTE, { customBackRoute: AUTH_HOME_ROUTE });
        return;
      }
      toastError('There was an issue. Please try again later.');
    }
  }, [errorCode]);

  const handleIcon = useCallback(() => {
    let CustomIcon;
    switch (provider) {
      case GOOGLE_TYPE:
        CustomIcon = () => <GoogleIcon />;
        break;
      case DISCORD_TYPE:
        CustomIcon = () => <DiscordIcon />;
        break;
      case BITSTAMP_TYPE:
        CustomIcon = () => <BitstampLogo />;
        break;
      case APPLE_TYPE:
        CustomIcon = () => <AppleIcon />;
        break;
      default:
        CustomIcon = () => null;
        break;
    }
    return (
      <View style={{ marginRight: 10 }}>
        <CustomIcon />
      </View>
    );
  }, [provider]);

  const signUpAction = useCallback(() => {
    if (!disclosureIds) return toastError('There was an issue. Please try again');
    trackSignUpTerms({
      auth_method: provider,
    });

    if (provider === EMAIL_TYPE) {
      return navigate(SIGNUP_FORM_ROUTE, {
        preSignIn: true,
      });
    }
    return dispatch(oauth({ oauthProvider: provider, disclosureIds }));
  }, [provider, disclosureIds]);

  return (
    <ScreenWrapperContainer bgColor={colors.lightGray11}>
      <AuthNavbar onBack={goBack} />
      <TopPadding />
      <Wrapper>
        <Header>{'Please Review\nand Accept'}</Header>
        <InnerWrapper>
          {isFetchingDisclosurses ? (
            <ActivityIndicator size="large" color={colors.blackBlue} />
          ) : (
            <>
              <View>
                {authDisclosures?.map((disclosure) => {
                  return (
                    <TermsItem
                      key={disclosure.id}
                      onPress={() =>
                        navigate(WEB_VIEW_ROUTE, {
                          uri: DISCLOSURES_LINKS_MAP[disclosure.id] || disclosure.content_uri,
                        })
                      }
                    >
                      <TermsLabel>{disclosure.name}</TermsLabel>
                      <Icon name={ICONS.CHEVRON_RIGHT} size={20} color={colors.blackBlue} />
                    </TermsItem>
                  );
                })}
              </View>
              <View>
                <BottomDesc>
                  By tapping `Agree and Create Account`, you are acknowledging that you have reviewed and are accepting
                  the above documents.
                </BottomDesc>
                <Button
                  customLeftIcon={handleIcon}
                  type={PRIMARY_BUTTON}
                  testID={TERMS_AND_CONDITIONS_BTN_ID}
                  accessibilityLabel={TERMS_AND_CONDITIONS_BTN_ID}
                  label={isLogin ? 'Agree and Sign In' : 'Agree and Create Account'}
                  isLoading={isFetchingDisclosurses || !disclosureIds}
                  onPress={signUpAction}
                />
              </View>
            </>
          )}
        </InnerWrapper>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
