// @flow

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SwipeablePanel } from 'rn-swipeable-panel';
import styled, { useTheme } from 'styled-components/native';
import { View, Text, Image, Linking, TextInput, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';

// Components
import { KeyboardScrollView } from '../components/keyboard-scroll-view';
import { SwitchListItem } from '../components/switch-list-item';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';
import { Button } from '../components/atoms/button';
import { Icon } from '../components/icon';
import { goBack } from '../router/navigation-service';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { toastSuccess } from '../utils/toast';
import { alert } from '../utils/alert';
import { openLink } from '../utils/gaming/go-to-url';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Constants
import { ICONS, REMIX } from '../constants/icons';
import { socialArray } from '../constants/my-zbd';
import { spacing, typo, colors, vars } from '../theme';

// Selectors
import { selectAccount, selectZbdgg } from '../selectors/account';

// Actions
import { fetchUser } from '../actions/user';
import { patchUser } from '../actions/patch-user';
import { fetchUserStaticCharge } from '../actions/fetch-user-static-charge';
import { patchUserStaticCharge } from '../actions/patch-user-static-charge';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

// Assets
import zbdggImage from '../assets/images/zbdgg/zbdgg-example-2.png';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const PAGE_TITLE = 'Your ZBD Page';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    padding: 3 * spacing.base,
    paddingBottom: 0,
  },
  inputWrapper: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  socialItemsWrapper: {
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
    overflow: 'hidden',
  },
  minWrapper: {
    borderRadius: vars.borderRadius,
    paddingHorizontal: spacing.base * 2,
    paddingBottom: spacing.base * 2,
  },
  loaderWrapper: {
    paddingLeft: 3 * spacing.base,
  },
  input: {
    maxHeight: 140,
    color: colors.black,
    fontSize: typo.size.regular,
    fontFamily: typo.main.whyteRegular,
    paddingHorizontal: 2 * spacing.base,
    letterSpacing: typo.letterSpacing.looser,
    width: '100%',
  },
  textArea: {
    paddingTop: spacing.base,
    height: 80,
  },
  inputSocialIcon: {
    marginHorizontal: spacing.base * 2,
  },
  viewCommentStream: {
    paddingHorizontal: 15,
    paddingTop: 2 * spacing.base,
  },
  satsWrapper: {
    width: '100%',
    position: 'relative',
  },
  satsTextWrapper: {
    right: spacing.base * 2,
    height: 25,
    top: 70 / 2 - 20,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    justifyContent: 'center',
    borderRadius: vars.borderRadius,
  },
  satsText: {
    fontSize: typo.size.tiny,
    textTransform: 'uppercase',
    fontFamily: typo.main.whyteBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  swipeableContentWrapper: {
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'column',
    paddingVertical: 4 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  descriptionText: {
    fontSize: 14,
    paddingTop: 8,
    lineHeight: 20,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.loose,
  },
  introBadgeWrapper: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    borderWidth: 1,
    marginHorizontal: 8,
    marginVertical: -4,
    borderColor: '#9260f7',
  },
  introBadge: {
    fontSize: 9,
    color: '#9260f7',
    fontFamily: typo.main.semiBold,
  },
  introTitleWrapper: {
    paddingTop: 1 * spacing.base,
    paddingHorizontal: 2 * spacing.base,
  },
  introTitle: {
    textAlign: 'center',
    letterSpacing: -1,
    fontSize: typo.size.large2,
    fontFamily: typo.main.bold,
  },
  lnAddressWrapper: {
    width: '100%',
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2 * spacing.base,
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  lnAddress: {
    fontSize: typo.size.medium,
    textTransform: 'lowercase',
    paddingHorizontal: spacing.base,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  descriptionWrapper: {},
  descriptionHeader: {
    marginTop: 3 * spacing.base,
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
  },
  socialWrapper: {
    paddingTop: 2 * spacing.base,
  },
  socialItemWrapper: {},
  socialInputMain: {
    paddingLeft: 0.25 * spacing.base,
    fontFamily: typo.main.whyteRegular,
  },
  socialInputMainWebsite: {
    paddingLeft: spacing.base,
  },
  zbdggImageWrapper: {
    borderRadius: 4,
    marginVertical: 4 * spacing.base,
  },
  zbdggImage: {
    width: '100%',
    height: 600,
    resizeMode: 'contain',
  },
  sectionTitleWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moreOptions: {
    marginBottom: -spacing.base,
  },
  divider: {
    marginTop: 2 * spacing.base,
  },
});

const ButtonContainer = styled.View`
  padding: ${spacing.base * 3}px;
  width: 100%;
`;

const VisitProfile = styled.View`
  margin-top: ${spacing.base * 2}px;
  background-color: ${({ theme }) => theme.colors.myZbdCardBG};
  padding: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius}px;
  display: flex;
  justify-content: space-between;
  flex-direction: row;
`;

const VisitTextWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const VisitText = styled.Text`
  color: ${({ theme }) => theme.colors?.textPrimary};
  font-size: 14px;
  font-family: ${typo.main.whyteBold};
`;

interface Socials {
  twitter: string;
  twitch: string;
  youtube: string;
  facebook: string;
  instagram: string;
  website: string;
}

export const ZBDGGScreen = () => {
  const dispatch = useAppDispatch();

  const zbdgg = useSelector(selectZbdgg);
  const account = useSelector(selectAccount);
  const theme = useTheme();

  const [social, setSocial] = useState<Socials>({
    twitter: '',
    twitch: '',
    youtube: '',
    facebook: '',
    instagram: '',
    website: '',
  });
  const [publicBio, setPublicBio] = useState<string>(account.data.publicBio || '');
  const [hasChanged, setHasChanged] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('Thank You!');
  const [isPublicPayPageEnabled, setIsPublicPayPageEnabled] = useState<boolean>(
    account.data.isPublicPayPageEnabled || true
  );
  const [successScroll, setSuccessScroll] = useState<boolean>(false);

  useAndroidBackButton();

  const handleChangeSocial = (kind: string, val: string) => {
    if (kind !== 'website') {
      const fullURL = val.split('/');
      if (fullURL.length >= 4) {
        const actualIdentifier = fullURL.slice(-1)[0];
        if (actualIdentifier.length > 0) {
          val = actualIdentifier;
        }
      }
    }

    setHasChanged(true);
    setSocial((prevSocials) => ({
      ...prevSocials,
      [kind]: val,
    }));
  };

  const renderLoader = useCallback(() => {
    return (
      <View style={styles.loaderWrapper}>
        <ActivityIndicator size={36} color={theme.colors.paymentDetailsLoader} />
      </View>
    );
  }, [theme.colors.paymentDetailsLoader]);

  // Initialize state with existing data
  useEffect(() => {
    setSocial({
      twitter: account.data.social?.twitter || '',
      twitch: account.data.social?.twitch || '',
      youtube: account.data.social?.youtube || '',
      facebook: account.data.social?.facebook || '',
      instagram: account.data.social?.instagram || '',
      website: account.data.social?.website || '',
    });
  }, [account.data.social]);

  useEffect(() => {
    const fetchStaticCharge = async () => {
      await dispatch(fetchUserStaticCharge());
    };
    fetchStaticCharge();
  }, [dispatch]);

  const prevIsFetching = useRef(zbdgg.isFetching);
  const prevAccountFetching = useRef(account.isFetching);
  useEffect(() => {
    if (!zbdgg.isFetching && zbdgg.isFetching !== prevIsFetching.current) {
      setSuccessMessage(zbdgg.data.successMessage);
    }

    if (!account.isFetching && prevAccountFetching.current !== account.isFetching) {
      const newSocialURLs = socialArray.reduce((acc, [kind]) => {
        acc[kind] = account.data.social?.[kind] || '';
        return acc;
      }, {} as Socials);
      setSocial(newSocialURLs);
    }
    prevIsFetching.current = zbdgg.isFetching;
    prevAccountFetching.current = account.isFetching;
  }, [zbdgg, account]);

  const handleSubmitSaveSettings = async () => {
    await Promise.all([
      dispatch(
        patchUser({
          social,
          userId: account.data.id,
          publicBio,
          isPublicPayPageEnabled,
        })
      ),
      dispatch(
        patchUserStaticCharge({
          successMessage,
        })
      ),
    ]);

    setHasChanged(false);

    toastSuccess('Your zbd.gg page has been updated!');

    dispatch(fetchUser());
  };

  const handlePublicPayPageStatusChange = useCallback(() => {
    const username = account.data.username;

    if (isPublicPayPageEnabled) {
      alert({
        title: 'Disable zbd.gg?',
        description: `Are you sure? You will not be able to receive any further payments from zbd.gg/${username} page.`,
        actions: [
          {
            text: 'Yes',
            onPress: () => {
              setIsPublicPayPageEnabled(false);
              handleSubmitSaveSettings();
            },
          },
          {
            text: 'Cancel',
            onPress: () => {},
            style: 'cancel',
          },
        ],
      });
    } else {
      setIsPublicPayPageEnabled(true);
      handleSubmitSaveSettings();
    }
  }, [account.data.username, isPublicPayPageEnabled]);

  const handleOpenBrowser = async (url: string) => {
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      alert({
        title: 'Cannot Open',
        description: "Not sure why, but ZEBEDEE can't open this URL in the browser. Please try again.",
      });
    }
  };

  const handleChangeText = useCallback((property: string, value: string) => {
    if (property === 'successMessage' || property === 'publicBio') {
      if (value.length > 140) return;
      if (property === 'successMessage' && value.includes('\n')) setSuccessScroll(true);
      if (property === 'successMessage') {
        setSuccessMessage(value);
        setHasChanged(true);
        return;
      }
      if (property === 'publicBio') {
        setPublicBio(value);
        setHasChanged(true);
      }
    }
  }, []);

  // Render methods can be converted to individual components or remain as functions within the component
  const renderSocialURLPanel = useCallback(() => {
    return (
      // @ts-ignore
      <SwipeablePanel
        noBar
        fullWidth
        openLarge
        closeOnTouchOutside
        showCloseButton={false}
        style={{ backgroundColor: theme.colors.listItemBackground }}
      >
        <View style={styles.swipeableContentWrapper}>
          <View style={styles.introBadgeWrapper}>
            <Text style={styles.introBadge}>New Feature</Text>
          </View>
          <View style={styles.introTitleWrapper}>
            <Text style={[styles.introTitle, { color: theme.colors.listItemText }]}>Social Media Links</Text>
          </View>
          <View style={styles.descriptionWrapper}>
            <Text style={[styles.descriptionHeader, { color: theme.colors.listItemText }]}>What is this?</Text>
            <Text style={[styles.descriptionText, { color: theme.colors.listItemDescription }]}>
              Use this to add links to your website and social pages to your public zbd.gg profile page. That way, you
              can use your profile page to let people find you everywhere online!
            </Text>
            <View style={styles.zbdggImageWrapper}>
              <Image style={styles.zbdggImage} source={zbdggImage} resizeMode={'cover'} />
            </View>
            <View>
              <Button
                icon={ICONS.Z_ZEB_LOGO}
                type={ButtonTypes.MAGIC_BLUE_BUTTON}
                label="View Gamertag Page"
                onPress={() => handleOpenBrowser(`https://zbd.gg/${account.data.username}`)}
              />
            </View>
          </View>
        </View>
      </SwipeablePanel>
    );
  }, [
    theme.colors.listItemBackground,
    theme.colors.listItemText,
    theme.colors.listItemDescription,
    account.data.username,
  ]);

  const renderSocialOptions = useCallback(() => {
    return (
      <View style={styles.socialWrapper}>
        <View style={styles.sectionTitleWrapper}>
          <SectionTitle
            noPaddingLeft
            noBorderBottom
            label="Social Links"
            customBackground="transparent"
            customFontColor={theme.colors.textPrimary}
          />
        </View>
        <View style={[styles.socialItemsWrapper, { borderColor: theme.colors.textInputBorder3 }]}>
          {socialArray
            .map(([kind, label, iconName, placeholder]) => [kind, label, iconName, placeholder, social[kind]])
            .map(([kind, label, iconName, placeholder, value], index) => (
              <View
                key={label}
                style={[
                  styles.inputWrapper,
                  {
                    borderWidth: 0,
                    borderRadius: 0,
                    borderBottomWidth: index === 6 ? 0 : 1,
                    borderBottomColor: theme.colors.textInputBorder3,
                  },
                  styles.socialItemWrapper,
                ]}
              >
                {account.isFetching ? (
                  renderLoader()
                ) : (
                  <>
                    <Icon
                      name={iconName}
                      type={REMIX}
                      color={value ? theme.colors.textPrimary : theme.colors.neutralText}
                      size={18}
                      style={[styles.inputSocialIcon]}
                    />
                    <TextInput
                      value={value}
                      autoCorrect={false}
                      autoCapitalize={'none'}
                      placeholderTextColor={theme.colors.textInputPlaceholder2}
                      onChangeText={(val) => handleChangeSocial(kind, val)}
                      placeholder={placeholder}
                      style={[styles.input, { color: theme.colors.textInputText }, styles.socialInputMain]}
                    />
                  </>
                )}
              </View>
            ))}
        </View>
      </View>
    );
  }, [account.isFetching, renderLoader, social, theme.colors]);

  return (
    <ScreenWrapperContainer style={[styles.wrapper, { backgroundColor: theme.colors.securitySettingsBackground }]}>
      <NavBarContainer
        title={PAGE_TITLE}
        leftIconColor={theme.colors.textPrimary}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <KeyboardScrollView
        bounces={false}
        contentContainerStyle={[styles.content, { backgroundColor: theme.colors.securitySettingsBackground }]}
      >
        <TopPadding />
        <SwitchListItem
          borderRadius
          title="Enable your ZBD Webpage"
          isChecked={isPublicPayPageEnabled}
          customBackground="transparent"
          onChange={handlePublicPayPageStatusChange}
        />
        <VisitProfile>
          <VisitTextWrapper>
            <Icon
              color={theme?.colors?.textPrimary}
              style={{ marginRight: 5 }}
              size={16}
              name={ICONS.RMX_LINK}
              type={REMIX}
            />
            <VisitText>{`zbd.gg/${account.data.username}`}</VisitText>
          </VisitTextWrapper>
          <TouchableOpacity onPress={() => openLink(`https://zbd.gg/${account.data.username}`)}>
            <VisitTextWrapper>
              <VisitText>Visit</VisitText>
              <Icon
                color={theme?.colors?.textPrimary}
                style={{ marginLeft: 5 }}
                size={18}
                name={ICONS.RMX_ARROW_RIGHT}
                type={REMIX}
              />
            </VisitTextWrapper>
          </TouchableOpacity>
        </VisitProfile>
        <View style={styles.divider} />
        {isPublicPayPageEnabled && (
          <React.Fragment>
            <SectionTitle
              noPaddingLeft
              noBorderBottom
              label="Page Content"
              customBackground="transparent"
              customFontColor={theme.colors.textPrimary}
            />
            <View
              style={{
                ...styles.minWrapper,
                backgroundColor: theme.colors.myZbdCardBG,
              }}
            >
              <SectionTitle
                noPaddingLeft
                noBorderBottom
                label="Description"
                customBackground="transparent"
                customFontColor={theme.colors.textPrimary}
              />
              <View
                style={[
                  styles.inputWrapper,
                  styles.textArea,
                  {
                    borderColor: theme.colors.textInputBorder3,
                  },
                ]}
              >
                {zbdgg.isFetching ? (
                  renderLoader()
                ) : (
                  <TextInput
                    multiline
                    value={publicBio}
                    placeholder={'Tell me something...'}
                    placeholderTextColor={theme.colors.textInputPlaceholder}
                    onChangeText={(val) => handleChangeText('publicBio', val)}
                    style={[styles.input, styles.textArea, { color: theme.colors.textInputText }]}
                  />
                )}
              </View>
              <View style={{ marginTop: 2 * spacing.base }} />
              <SectionTitle
                noPaddingLeft
                noBorderBottom
                label="Thank you message"
                customBackground="transparent"
                customFontColor={theme.colors.textPrimary}
              />
              <View
                style={[
                  styles.inputWrapper,
                  {
                    borderColor: theme.colors.textInputBorder3,
                  },
                ]}
              >
                {zbdgg.isFetching ? (
                  renderLoader()
                ) : (
                  <TextInput
                    multiline
                    scrollEnabled={successScroll}
                    textAlignVertical="top"
                    value={successMessage}
                    placeholder={'Thank you!'}
                    placeholderTextColor={theme.colors.textInputPlaceholder}
                    style={[styles.input, { color: theme.colors.textInputText, textAlign: 'center' }]}
                    onChangeText={(val) => handleChangeText('successMessage', val)}
                  />
                )}
              </View>
              {renderSocialOptions()}
            </View>
          </React.Fragment>
        )}
      </KeyboardScrollView>
      <ButtonContainer>
        <Button
          type={ButtonTypes.MAGIC_BLUE_BUTTON}
          onPress={handleSubmitSaveSettings}
          label="Save"
          isLoading={account.isFetching}
          icon={ICONS.CHECK_CIRCLE}
          isDisabled={!hasChanged}
        />
      </ButtonContainer>
      {renderSocialURLPanel()}
    </ScreenWrapperContainer>
  );
};
