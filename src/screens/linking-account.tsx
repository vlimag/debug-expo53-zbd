/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { KeyboardAvoidingView, Platform, View, ViewStyle } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

// Components
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { EditLinkedAddr } from '../components/cash-out/edit-linked-addr';
import { LNAddressCheck } from '../components/cash-out/ln-address-check';
import { SectionTitle } from '../components/section-title';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack, navigate } from '../router/navigation-service';
import { handleAtSign } from '../utils/lightning-address';
import { handlePartnerLogo } from '../utils/cash-out';
import { truncate } from '../utils/string';

// Redux
import { selectTheme } from '../selectors/theme';
import { fetchBitnobUserData, linkUserAddress, unlinkUserAddress } from '../actions/account-linking';
import { selectLinkedAccounts } from '../selectors/linked-accounts';
import { clearBottomSheet } from '../actions/in-app-bottom-sheet';

// Constants
import { ICONS } from '../constants/icons';
import { spacing, typo } from '../theme';
import { PRIMARY_BUTTON, TRANSPARENT_BUTTON } from '../constants/buttons';
import { WEB_VIEW_ROUTE } from '../constants/routes';
import {
  HUBDB_PARTNER_DOMAIN,
  HUBDB_PARTNER_LONG_DESC,
  HUBDB_PARTNER_NAME,
  HUBDB_PARTNER_WEBSITE,
  HUBDB_PROVIDER_NAME,
  HUBDB_REFERRAL_URL,
} from '../constants/cash-out';
import images from '../theme/images';
import { PLATFORM_IOS } from '../constants/platform';
import { CONFIG_ENV } from '../config/env';
import { LINKING_ACCOUNT_SCREEN_WRAPPER_ID } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

const ButtonWrapper = styled(View)<{ $screenWidth: number }>`
  padding: ${spacing.base * 3}px 0;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
`;

const Logo = styled.Image`
  width: 80px;
  height: 80px;
  margin: ${spacing.base * 3}px 0;
`;

const TitleContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

const Title = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.medium2}px;
  text-align: center;
  margin-right: ${spacing.base / 2}px;
`;

const Description = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.neutralText};
  font-size: ${typo.size.middle}px;
  margin-top: ${spacing.base}px;
  text-align: center;
  width: 290px;
`;

const SubDesc = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  margin-top: ${spacing.base}px;
  text-align: center;
`;

const BottomContainer = styled.View`
  width: 100%;
  padding: ${spacing.base * 3}px;
  margin-top: ${({ $isLinked }) => ($isLinked ? 0 : spacing.base * 3)}px;
  background-color: ${({ theme }) => theme.colors.listItemBackground};
`;

const SectionWrapper = styled.View`
  width: 100%;
`;

const BottomTitle = styled.Text`
  font-family: ${typo.main.whyteSuper};
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.large}px;
  text-align: center;
`;

const BottomDesc = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: ${spacing.base}px 0 ${spacing.base * 2}px;
  font-size: ${typo.size.middle}px;
  text-align: center;
`;

const scrollViewStyles: ViewStyle = {
  alignItems: 'center',
  width: '100%',
};
const BadgeImage = styled.Image`
  width: 18px;
  height: 18px;
`;

type Props = {
  route: Record<string, any>;
};

type State = {
  error?: string;
  currentGamertag: string;
  isLoading?: Boolean;
  isAvailable: Boolean;
  isCurrentGamerTag: Boolean;
  addr?: string;
};

export const LinkingAccountScreen = ({ route }: Props) => {
  const { screenWidth } = useScreen();
  const theme = useSelector(selectTheme);
  const linkedAccounts = useSelector(selectLinkedAccounts);
  const dispatch = useAppDispatch();

  const getInitialState = (): State => {
    return {
      error: null,
      currentGamertag: '',
      isLoading: false,
      isAvailable: true,
      isCurrentGamerTag: false,
      addr: '',
    };
  };

  const [state, setState] = useState<State>(getInitialState());
  const { params } = route;
  const { partner, isLinked, isBitnob } = params || {};
  const domain =
    (partner?.values?.[HUBDB_PARTNER_WEBSITE] || partner?.partner_website)
      ?.split(/https?:\/\//)?.[1]
      ?.split('/')?.[0] || '';
  useAndroidBackButton();

  const handleTitle = () => {
    if (partner?.isCustom) return truncate(partner?.lnAddress, 20);
    return partner?.values?.[HUBDB_PROVIDER_NAME] || partner?.title;
  };

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer
      leftIconOnPress={goBack}
      title={partner?.values?.[HUBDB_PARTNER_NAME] || handleTitle()}
      leftIconName={ICONS.ARROW_LEFT}
    />
  );

  const goToPartnerWebsite = () =>
    navigate(WEB_VIEW_ROUTE, {
      uri:
        partner?.values?.[HUBDB_REFERRAL_URL] || partner?.values?.[HUBDB_PARTNER_WEBSITE] || partner?.partner_website,
    });

  const handleBottomAction = () => {
    if (isLinked) return dispatch(unlinkUserAddress(partner?.userAddr?.id || partner?.id));
    return goToPartnerWebsite();
  };

  const handleBitnobBEAction = async (code) => {
    const parsedCode = JSON.parse(code)?.code;
    if (parsedCode) await dispatch(fetchBitnobUserData(parsedCode));
  };

  const renderBottomAction = () => {
    const Comp = () => (
      <ButtonWrapper $screenWidth={screenWidth}>
        <Button
          label={isLinked ? 'Disconnect' : `Dont have ${partner?.values?.[HUBDB_PARTNER_NAME]}? Download now!`}
          isLoading={isLinked ? linkedAccounts.isUnlinkingAccount : false}
          isDisabled={isLinked ? linkedAccounts.isUnlinkingAccount : false}
          labelStyles={{
            color: theme.colors.textPrimary,
          }}
          onPress={handleBottomAction}
          wrapperStyles={{
            borderWidth: 1,
            paddingHorizontal: 10,
            borderColor: theme.colors.textPrimary,
          }}
          type={TRANSPARENT_BUTTON}
        />
      </ButtonWrapper>
    );

    if (isLinked) {
      if (isBitnob) return null;
      return <Comp />;
    }

    if (partner?.values?.[HUBDB_PARTNER_WEBSITE] || partner?.values?.[HUBDB_PARTNER_WEBSITE]) return <Comp />;
    return null;
  };

  const handleLink = () => {
    const auxDomain =
      partner?.values?.[HUBDB_PARTNER_DOMAIN] ||
      partner?.values?.[HUBDB_PARTNER_DOMAIN] ||
      partner?.partner_lightning_address ||
      '';
    dispatch(
      linkUserAddress({
        lnAddress: `${state.addr}${handleAtSign(auxDomain)}`,
      })
    );
  };

  return (
    <ScreenWrapperContainer testID={LINKING_ACCOUNT_SCREEN_WRAPPER_ID}>
      {renderNavBar()}
      <KeyboardAvoidingView
        behavior={Platform.OS === PLATFORM_IOS ? 'padding' : 'height'}
        style={{
          flex: 1,
        }}
      >
        <ScrollView contentContainerStyle={scrollViewStyles}>
          <TopPadding />
          <Logo source={handlePartnerLogo(partner)} resizeMode="contain" />
          <TitleContainer>
            <Title>{partner?.values?.[HUBDB_PARTNER_NAME] || handleTitle()}</Title>
            {!partner?.isCustom && (
              <BadgeImage
                resizeMode="contain"
                source={!partner?.isKnownProvider ? images.suggestedBadge : images.knowProviderBadge}
              />
            )}
          </TitleContainer>
          {(partner?.values?.[HUBDB_PARTNER_LONG_DESC] || partner?.subtitle) && (
            <Description>{partner?.values?.[HUBDB_PARTNER_LONG_DESC] || partner?.subtitle}</Description>
          )}
          {domain && <SubDesc onPress={goToPartnerWebsite}>{domain}</SubDesc>}
          {isLinked && (
            <SectionWrapper>
              <SectionTitle
                label="Linked Account"
                noBorderBottom
                customFont={typo.main.whyteBold}
                customFontColor={theme.colors.textPrimary}
                customBackground={theme.colors.background}
              />
            </SectionWrapper>
          )}
          <BottomContainer $isLinked={isLinked}>
            {isLinked ? (
              <EditLinkedAddr userAddr={partner?.userAddr || partner} partner={partner} disabled={isBitnob} />
            ) : (
              <>
                <BottomTitle>Link</BottomTitle>
                {isBitnob ? (
                  <>
                    <BottomDesc>Go to Bitnob directly to login</BottomDesc>
                    <Button
                      onPress={() => {
                        navigate(WEB_VIEW_ROUTE, {
                          uri: `${CONFIG_ENV.BITNOB_BASE_URL}?clientId=${CONFIG_ENV.BITNOB_CLIENT_ID}&scope=user:ln_address%20user:verification_level%20user:email%20user:username&redirectUrl=${CONFIG_ENV.BITNOB_REDIRECT_URL}&state=123`,
                          onMessage: async (e) => await handleBitnobBEAction(e.nativeEvent.data),
                        });
                        dispatch(clearBottomSheet());
                      }}
                      label="Log in with Bitnob"
                      type={PRIMARY_BUTTON}
                    />
                  </>
                ) : (
                  <>
                    <BottomDesc>Enter the address of the account you are linking</BottomDesc>
                    <LNAddressCheck
                      state={state}
                      setState={setState}
                      addr={state.addr}
                      domain={
                        partner?.values?.[HUBDB_PARTNER_DOMAIN] ||
                        partner?.values?.[HUBDB_PARTNER_DOMAIN] ||
                        partner?.partner_lightning_address
                      }
                    />
                    <Button
                      label="Save"
                      isLoading={linkedAccounts.isLinkingAccount}
                      isDisabled={
                        !state.isAvailable || state.isLoading || state.error || state.isCurrentGamerTag || !state.addr
                      }
                      wrapperStyles={{
                        marginTop: spacing.base * 3,
                      }}
                      type={PRIMARY_BUTTON}
                      onPress={handleLink}
                    />
                  </>
                )}
              </>
            )}
          </BottomContainer>
          {renderBottomAction()}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapperContainer>
  );
};
