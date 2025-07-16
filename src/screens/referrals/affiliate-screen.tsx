import React, { useCallback, useMemo } from 'react';
import { useTheme } from 'styled-components';
import styled from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ActivityIndicator, ScrollView, Share, RefreshControl } from 'react-native';
import Intercom, { IntercomContent } from '@intercom/intercom-react-native';
import { useSelector } from 'react-redux';

// Constants
import { colors, spacing, typo, vars } from '../../theme';
import { REFERRAL_SCREEN_ACTIVITY_INDICATOR_TEST_ID, REFERRAL_SCREEN_COPY_TEST_ID } from '../../constants/tests';
import { ICONS } from '../../constants/icons';
import { RESIZE_CONTAIN } from '../../constants/image';
import { LIGHT_THEME } from '../../constants/themes';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import {
  FwbEnum,
  REFERRAL_CODE_SHARE_MESSAGE_BASE,
  REFERRAL_CODE_SHARE_MESSAGE_TWO_FOR_TWO,
  REFERRAL_CODE_URL,
} from '../../constants/referral-code';
import { IdVerificationNavigationOriginEnum, VerificationState } from '../../constants/id-verification';
import { PASS_KYC_ROUTE } from '../../constants/routes';
import { MAGIC_BLUE_BUTTON } from '../../constants/buttons';

// Utils
import { goBack, navigate } from '../../router/navigation-service';
import { formatDateToString } from '../../utils/datetime';
import { saveToClipboard } from '../../utils/clipboard';
import { toastSuccess } from '../../utils/toast';

// Components
import { Icon } from '../../components/icon';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { MagicButton } from '../../components/atoms/buttons/magic-button';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { ReferralBanner } from '../../components/referral-banner';
import { AnimatedTouchable } from '../../components/animated-touchable';
import { Button } from '../../components/atoms/button';

// Assets
import affiliateHeader from '../../assets/images/referrals/affiliate-header.png';
import step1 from '../../assets/images/referrals/step-1.png';
import step2 from '../../assets/images/referrals/step-2.png';
import step3 from '../../assets/images/referrals/step-3.png';
import step4 from '../../assets/images/referrals/step-4.png';
import sparkle from '../../assets/images/referrals/sparkle.png';
import coin from '../../assets/images/referrals/coin.png';
import logoBlack from '../../assets/images/zeb/sparkle-black.png';
import logoWhite from '../../assets/images/zeb/sparkle-white.png';
import twoForTwoHeader from '../../assets/images/referrals/two_for_two.png';

// Hooks
import { useReferredUsers } from '../../hooks/query/useReferrals';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useAds } from '../../hooks/query/useAds';
import { useIsIdVerified } from '../../hooks/useIsIdVerified';

// Selectors
import { selectIdVerification } from '../../selectors/id-verification';

const Container = styled(Animated.View)`
  width: 100%;
  align-items: center;
  padding: ${spacing.base * 2}px ${spacing.base * 3}px 0;
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ theme }) => theme.colors?.background8};
`;

const imageRatios = {
  [FwbEnum.TwoForTwo]: {
    ratio: 1.55,
    multiplier: 30,
  },
  [FwbEnum.Base]: {
    ratio: 2.8645,
    multiplier: 12,
  },
};

const TopImage = styled.Image<{ $fwbType: FwbEnum; $screenWidth: number }>`
  ${({ $fwbType, $screenWidth }) => {
    const { ratio, multiplier } = imageRatios[$fwbType ?? FwbEnum.Base];
    return `
      height: ${($screenWidth - spacing.base * multiplier) / ratio || 0}px;
      max-width: ${$screenWidth - spacing.base * multiplier}px;
      margin-top: -43px;
    `;
  }}
`;

const LogoImg = styled.Image`
  width: 76px;
  height: 24px;
  margin-top: ${spacing.base * 2}px;
`;

const CodeContainer = styled(AnimatedTouchable)`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${spacing.base * 2}px;
  padding: ${spacing.base * 2}px;
  justify-content: center;
  margin-top: 6px;
  width: 100%;
  border-radius: ${vars.borderRadius}px;
  border: 1px solid ${({ theme }) => (theme.type === LIGHT_THEME ? colors.lightGray2 : colors.darkGray2)};
`;

const CodeText = styled.Text`
  font-family: ${typo.main.regular};
  font-size: ${typo.size.middle}px;
  color: ${({ theme }) => theme.colors?.textPrimary};
  margin-right: 22px;
`;

const SectionWrapper = styled(Animated.View)`
  position: relative;
  align-items: center;
  margin-bottom: 10px;
  flex-direction: row;
  justify-content: center;
`;

const SectionLabel = styled.Text`
  font-family: ${typo.main.regular};
  font-size: 28px;
  line-height: 32px;
  margin-top: ${spacing.base * 4}px;
  color: ${({ theme }) => theme.colors?.textPrimary};
  text-align: center;
`;

const MainSectionLabel = styled(SectionLabel)`
  font-family: ${typo.main.whyteBold};
  margin-top: ${spacing.base}px;
`;

const Description = styled(SectionLabel)`
  margin-bottom: 6px;
  line-height: 22px;
  margin-top: 6px;
  font-size: 14px;
`;

const DescriptionBold = styled(Description)`
  font-family: ${typo.main.whyteBold};
`;

const FootNotesContainer = styled.View`
  position: relative;
  margin-top: ${spacing.base * 2}px;
  align-items: center;
  width: 100%;
  margin-bottom: -${spacing.base * 2}px;
  gap: -14px;
`;

const FootNotes = styled(Description)`
  font-size: ${typo.size.nano}px;
  text-align: center;
`;

const TextWithSubscript = styled.View`
  flex-direction: row;
  align-items: flex-end;
  display: inline;
`;

const Subscript = styled.Text`
  font-size: 8px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors?.textPrimary};
  line-height: 10px;
  margin-bottom: 2px;
  position: relative;
  top: -4px;
`;

const FootNotesSubscript = styled(Subscript)`
  font-size: 6px;
  top: 0px;
`;

const BottomWrapper = styled.View`
  align-items: center;
  justify-content: center;
  display: flex;
  margin: ${spacing.base * 2}px 0;
  width: 100%;
`;

const YourRefCodeTitle = styled(Description)`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.darkBlue : colors.lime)};
  margin-bottom: 0;
  margin-top: 20px;
`;

const CardDescription = styled.Text`
  color: ${({ theme }) => theme.colors?.textPrimary};
  text-align: left;
  font-size: ${typo.size.regular}px;
  font-family: ${typo.main.whyteRegular};
  line-height: 17px;
`;

const RowContainer = styled.View<{ $spaceBetween?: boolean; $paddingRight: boolean }>`
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding-right: ${spacing.base * 3}px;
  width: 100%;
`;

const ReferredRowContainer = styled(RowContainer)`
  justify-content: space-between;
  padding-right: 0;
  padding-top: ${spacing.base}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.lightGray2 : colors.darkGray2)};
  margin-top: ${spacing.base}px;
`;

const ReferredLabel = styled(PrimaryLabel)`
  font-size: 14px;
  color: ${({ theme }) => theme.colors?.textPrimary};
`;

const ReferredLabel2 = styled(ReferredLabel)`
  font-size: 12px;
  margin-right: 0;
`;

const StepImage = styled.Image`
  width: 33px;
  height: 33px;
  margin-right: 12px;
`;

const ReferralsHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  width: 100%;
`;

const ReferralsHeaderLabel = styled(ReferredLabel)`
  color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.darkBlue : colors.lime)};
  font-family: ${typo.main.whyteBold};
`;

const CTAContainer = styled.TouchableOpacity`
  justify-content: center;
  align-items: center;
  flex-direction: row;
  margin-bottom: ${spacing.base * 2}px;
`;

const CTALabel = styled(CardDescription)`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
  margin-right: 2px;
  font-size: 14px;
  line-height: 19px;
`;

const EmptyReferrals = styled.View<{ $screenWidth: number }>`
  gap: 14px;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 12}px;
`;

const EmptyReferralsLabel = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
  font-size: 18px;
  text-align: center;
`;

const AbsoluteImg = styled.Image`
  position: absolute;
  top: -20px;
  right: 20px;
  width: 30px;
  height: 30px;
  z-index: 2;
`;

const AbsoluteImgReversed = styled(AbsoluteImg)`
  transform: scaleX(-1);
  left: 0px;
`;

const CopyIcon = styled(Icon)`
  position: absolute;
  right: 16px;
`;

const IdVerificationButton = styled(Button)`
  margin-top: ${spacing.base * 1.5}px;
`;

const ActivityIndicatorWrapper = styled(ActivityIndicator)`
  margin-top: ${spacing.base * 2}px;
`;

const HowItWorksRow = ({ image, description }: { image: string; description: string }) => (
  <RowContainer $paddingRight style={{ flexDirection: 'row', marginBottom: 20, left: -8 }}>
    <StepImage source={image} size={24} resizeMode={RESIZE_CONTAIN} />
    <CardDescription>{description}</CardDescription>
  </RowContainer>
);

const ReferredRow = ({ gamertag, createdAt }: { gamertag: string; createdAt: string }) => (
  <ReferredRowContainer>
    <ReferredLabel>{gamertag}</ReferredLabel>
    <ReferredLabel2>{formatDateToString(createdAt)}</ReferredLabel2>
  </ReferredRowContainer>
);

export const AffiliateScreen = () => {
  const { screenWidth } = useScreen();
  const theme = useTheme();
  const { data: adsConfig, isLoading: isAdsConfigLoading } = useAds();
  const isIdVerified = useIsIdVerified();
  const { status: verificationStatus } = useSelector(selectIdVerification);

  const onIdVerificationClicked = useCallback(
    () => navigate(PASS_KYC_ROUTE, { navigationOrigin: IdVerificationNavigationOriginEnum.ReferralsScreen }),
    []
  );

  const isTwoForTwo = adsConfig?.fwb_page === FwbEnum.TwoForTwo;

  const mustIdVerify = isTwoForTwo && !isIdVerified;

  const { referred, isFetching, refetch } = useReferredUsers({ enabled: mustIdVerify === false && !!adsConfig });

  useAndroidBackButton();

  const codeUrl = `${REFERRAL_CODE_URL}${referred?.code}${isTwoForTwo ? '&deep_link_value=fwb_two_for_two' : ''}`;

  const handleShare = useCallback(() => {
    if (!referred) return;
    Share.share({
      message: `${
        isTwoForTwo ? REFERRAL_CODE_SHARE_MESSAGE_TWO_FOR_TWO : REFERRAL_CODE_SHARE_MESSAGE_BASE
      }\n\n${codeUrl}`,
    });
  }, [referred]);

  const handleCopyToClipboard = useCallback(async () => {
    if (!referred) return;
    await saveToClipboard(codeUrl);
    toastSuccess('Referral code copied to clipboard');
  }, [referred]);

  const codeOrIdVerificationUi = useMemo(() => {
    if (isFetching || isAdsConfigLoading) {
      return (
        <ActivityIndicatorWrapper
          testID={REFERRAL_SCREEN_ACTIVITY_INDICATOR_TEST_ID}
          size="small"
          color={theme.colors.magicBlue}
        />
      );
    }

    const children = mustIdVerify ? (
      <IdVerificationButton
        type={MAGIC_BLUE_BUTTON}
        onPress={onIdVerificationClicked}
        label={verificationStatus === VerificationState.Processing ? 'Processing ID Verification' : 'Verify Now'}
      />
    ) : (
      <>
        <CodeContainer onPress={handleCopyToClipboard} testID={REFERRAL_SCREEN_COPY_TEST_ID}>
          {referred?.code ? (
            <>
              <CodeText numberOfLines={1}>{codeUrl}</CodeText>
              <CopyIcon name={ICONS.CLIPBOARD} size={20} color={theme.colors.textPrimary} />
            </>
          ) : (
            <CodeText>No code</CodeText>
          )}
        </CodeContainer>
        <MagicButton
          onPress={handleShare}
          bg={theme.type === LIGHT_THEME ? colors.darkBlue : colors.lime}
          label="Share"
          labelColor={theme.type === LIGHT_THEME ? colors.white : colors.dark}
          iconName={ICONS.SHARE}
          width={100}
        />
      </>
    );

    return (
      <>
        <YourRefCodeTitle>{mustIdVerify ? 'Unlock your referral link' : 'Your referral link'}:</YourRefCodeTitle>
        {children}
      </>
    );
  }, [mustIdVerify, verificationStatus, referred?.code, codeUrl, onIdVerificationClicked, handleCopyToClipboard]);

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        title="ZBD Friends with Benefits"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: spacing.base * 3,
        }}
        refreshControl={
          <RefreshControl
            colors={[colors.white]}
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={theme.colors.loaderBrand}
            progressBackgroundColor={theme.colors.loaderBrand}
          />
        }
      >
        <TopPadding />
        <Container style={{ paddingBottom: spacing.base * 3 }}>
          <TopImage
            $fwbType={adsConfig?.fwb_page}
            $screenWidth={screenWidth}
            source={isTwoForTwo ? twoForTwoHeader : affiliateHeader}
            resizeMode={RESIZE_CONTAIN}
          />
          {!isTwoForTwo && (
            <LogoImg source={theme.type === LIGHT_THEME ? logoBlack : logoWhite} resizeMode={RESIZE_CONTAIN} />
          )}
          <MainSectionLabel>{isTwoForTwo ? '$2 for you, $2 for\na friend' : 'Friends with\nBenefits'}</MainSectionLabel>
          <Description>
            {isTwoForTwo ? (
              <>
                Limited time only, invite your friends to ZBD using your referral code, and you'll each automatically
                receive <DescriptionBold>$2</DescriptionBold> in sats after they sign up
                <TextWithSubscript>
                  <Subscript>1</Subscript>
                </TextWithSubscript>{' '}
                and get verified
                <TextWithSubscript>
                  <Subscript>2</Subscript>
                </TextWithSubscript>
                .
              </>
            ) : (
              <>
                Invite your friends to ZBD using your referral code, and you'll automatically receive a{' '}
                <DescriptionBold>20%</DescriptionBold> match of their earnings
              </>
            )}
          </Description>
          {!isTwoForTwo && (
            <Description>
              Invite 5 friends and get a <DescriptionBold>30% match!</DescriptionBold>
            </Description>
          )}
          {codeOrIdVerificationUi}
          {isTwoForTwo && (
            <FootNotesContainer>
              <FootNotes>
                <TextWithSubscript>
                  <FootNotesSubscript>1</FootNotesSubscript>
                </TextWithSubscript>{' '}
                New US users only
              </FootNotes>
              <FootNotes>
                <TextWithSubscript>
                  <FootNotesSubscript>2</FootNotesSubscript>
                </TextWithSubscript>{' '}
                Must verify identity within 7 days of signing up
              </FootNotes>
            </FootNotesContainer>
          )}
        </Container>
        {isTwoForTwo && (
          <>
            <SectionWrapper>
              <SectionLabel>Keep on earning</SectionLabel>
            </SectionWrapper>
            <ReferralBanner addon={<AbsoluteImgReversed source={sparkle} resizeMode={RESIZE_CONTAIN} />} />
          </>
        )}
        <SectionWrapper>
          <SectionLabel>How it works</SectionLabel>
        </SectionWrapper>
        <Container>
          <AbsoluteImg source={sparkle} resizeMode={RESIZE_CONTAIN} />
          <HowItWorksRow image={step1} description="Send your friends your referral link." />
          <HowItWorksRow image={step2} description="Your friends must sign up for ZBD using your referral link." />
          {isTwoForTwo && (
            <HowItWorksRow
              image={step3}
              description="You each automatically get paid $2 in sats after they sign up and confirm their identity."
            />
          )}
          <RowContainer $paddingRight style={{ flexDirection: 'row', marginBottom: 20, left: -8 }}>
            <StepImage source={isTwoForTwo ? step4 : step3} size={24} resizeMode={RESIZE_CONTAIN} />
            <CardDescription>You’ll automatically get paid a 20-30% match of their earnings.</CardDescription>
          </RowContainer>
          <CTAContainer onPress={() => Intercom.presentContent(IntercomContent.articleWithArticleId('9125848'))}>
            <CTALabel>Full guide</CTALabel>
            <Icon
              name={ICONS.ARROW_RIGHT}
              size={16}
              color={theme.type === LIGHT_THEME ? colors.magicBlue : colors.lime}
            />
          </CTAContainer>
        </Container>
        <Animated.View entering={FadeInDown.delay(300)}>
          <SectionWrapper>
            <SectionLabel>Your invites</SectionLabel>
          </SectionWrapper>
          <Container style={{ paddingBottom: spacing.base * 2.5 }}>
            <AbsoluteImg source={coin} resizeMode={RESIZE_CONTAIN} />
            {isFetching ? (
              <EmptyReferrals $screenWidth={screenWidth}>
                <ActivityIndicator size="small" color={theme.colors.textPrimary} />
              </EmptyReferrals>
            ) : referred?.data?.length ? (
              <>
                <ReferralsHeader>
                  <ReferralsHeaderLabel>Gamertag</ReferralsHeaderLabel>
                  <ReferralsHeaderLabel>Joined</ReferralsHeaderLabel>
                </ReferralsHeader>
                {referred.data.map((item) => (
                  <ReferredRow key={item.id} gamertag={item.user?.username} createdAt={item.created_at} />
                ))}
              </>
            ) : (
              <EmptyReferrals $screenWidth={screenWidth}>
                <EmptyReferralsLabel>No invites yet</EmptyReferralsLabel>
                <Description>{`Share your code and make some\nfriends with benefits!`}</Description>
              </EmptyReferrals>
            )}
          </Container>
          <BottomWrapper>
            <CTAContainer onPress={() => Intercom.presentContent(IntercomContent.articleWithArticleId('9125844'))}>
              <CTALabel>Terms & Conditions</CTALabel>
              <Icon name={ICONS.ARROW_RIGHT} size={16} color={theme.type === LIGHT_THEME ? colors.dark : colors.lime} />
            </CTAContainer>
          </BottomWrapper>
        </Animated.View>
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
