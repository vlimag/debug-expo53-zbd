import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components/native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from 'styled-components';
import { Linking } from 'react-native';

// Components
import { NavBarContainer } from '../../../containers/nav-bar';
import { ScreenWrapperContainer } from '../../../containers/screenWrapper';
import { TopPadding } from '../../../components/atoms/top-padding';
import { Icon } from '../../../components/icon';
import { Button } from '../../../components/atoms/button';
import { Skeleton } from '../../../components/atoms/skeleton';
import { OfferEventsList } from '../../../components/earn/zbd-offers/offer-events-list';
import { BoldLabel, PrimaryLabel } from '../../../components/atoms/styled-atoms/styled';

// Constants
import { ICONS, REMIX } from '../../../constants/icons';
import { QUEST_DETAILS_ROUTE_WRAPPER_ID } from '../../../constants/tests';
import { PRIMARY_BUTTON } from '../../../constants/buttons';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { colors, spacing, typo } from '../../../theme';

// Hooks
import { useAndroidBackButton } from '../../../hooks/useAndroidBackButton';
import { useOffersDetails } from '../../../hooks/query/zbd-offers/useOfferDetails';
import { useGetOfferLink } from '../../../hooks/query/zbd-offers/useGetOfferLink';
import { useTrackScreenViews } from '../../../hooks/useTrackScreenView';

// Services
import { newRelicLog } from '../../../services/new-relic';

// Utils
import { goBack } from '../../../router/navigation-service';
import { formatSats } from '../../../utils/amounts';
import { parseHtmlToComponents } from '../../../utils/parse-html-components';
import { isHtmlContentEmpty } from '../../../utils/html';
import { formatDateTimeUserFriendly, formatRemainingTime } from '../../../utils/datetime';

// Assets
import bitcoinSideways from '../../../assets/images/bitcoin-sideways.png';

const ContentScrollView = styled.ScrollView`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

const HeaderContainer = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${spacing.base * 2}px;
  padding: ${spacing.base * 2}px;
  background-color: ${({ theme }) => theme.colors.background8};
`;

const OfferImage = styled.Image`
  width: 60px;
  height: 60px;
  border-radius: 8px;
  margin-right: ${spacing.base * 2}px;
`;

const OfferTitleWrapper = styled.View`
  flex-shrink: 1;
`;

const OfferTitle = styled(BoldLabel)`
  font-size: 18px;
  margin-bottom: 4px;
`;

const OfferSubtitle = styled(PrimaryLabel)`
  font-size: 14px;
`;

const OutterSectionWrapper = styled.View`
  margin: 8px ${spacing.base * 2}px;
`;

const SectionWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background8};
  padding: ${spacing.base * 2}px;
  border-radius: 12px;
`;

const SectionHeader = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 8px;
  gap: 4px;
`;

const SectionTitle = styled(BoldLabel)`
  font-size: ${spacing.base * 2}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const ButtonWrapper = styled.View`
  padding: ${spacing.base * 2}px;
  width: 100%;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.background7};
`;

const StatusOfferContainer = styled.View`
  padding: 0 ${spacing.base * 2}px ${spacing.base * 2}px;
  margin-top: -${spacing.base * 2}px;
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: 12px;
  align-items: center;
  justify-content: center;
`;

const StatusOfferInnerContainer = styled.View`
  margin: ${spacing.base * 2}px;
  padding: ${spacing.base * 2}px;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 12px;
  align-items: center;
  justify-content: center;
`;

const StatusPill = styled.View<{ isCompleted?: boolean }>`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  background-color: ${({ isCompleted }) => (isCompleted ? colors.blackBlue : colors.magicBlue)};
  border-radius: 24px;
  padding: 6px 12px;
  min-width: 150px;
`;

const StatusText = styled(BoldLabel)`
  color: ${colors.white};
  font-size: 14px;
  margin-left: 6px;
`;

const RegularStatus = styled(StatusText)`
  font-family: ${typo.main.whyteRegular};
`;

const StatusDateText = styled(PrimaryLabel)`
  font-size: 12px;
  margin-top: 8px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

type OfferSectionProps = {
  title: string;
  iconType?: string;
  icon: string;
  htmlContent?: string | null;
};

export const OfferSection: React.FC<OfferSectionProps> = ({ title, icon, iconType, htmlContent }) => {
  const theme = useTheme();

  // Convert HTML into React elements
  const renderedContent = useMemo(() => parseHtmlToComponents(htmlContent), [htmlContent]);

  if (!htmlContent || !htmlContent.trim() || isHtmlContentEmpty(htmlContent)) {
    return null;
  }

  return (
    <Animated.View entering={FadeInUp}>
      <OutterSectionWrapper>
        <SectionHeader>
          <Icon name={icon} type={iconType} size={18} color={theme.colors.textPrimary} />
          <SectionTitle>{title}</SectionTitle>
        </SectionHeader>
        <SectionWrapper>{renderedContent}</SectionWrapper>
      </OutterSectionWrapper>
    </Animated.View>
  );
};

export const QuestsDetailsScreen = ({ route }: { route: any }) => {
  const { params } = route;
  const { offerData } = params || {};
  const [isLoadingLink, setIsLoadingLink] = useState(false);

  useAndroidBackButton();
  useTrackScreenViews();

  const {
    data: offerDetailsData,
    isLoading,
    isError,
  } = useOffersDetails({
    offerId: offerData?.offer?.id,
    sessionId: offerData?.offer?.sessionId,
  });

  useEffect(() => {
    if (isError) goBack();
  }, [isError]);

  const { getOfferLink } = useGetOfferLink({ setIsLoadingLink });

  const details = offerDetailsData?.offerDetails?.offerData;

  const isOfferCompleted = details?.isUserCompleted;
  const paidAt = details?.paidAt;

  const brandLogo = details?.creativeFileUrl;
  const brandName = details?.headline || details?.name;
  const brandHeadline = details?.shortDescription || '';

  const events = details?.events || [];
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => (a.sequenceNumber || 0) - (b.sequenceNumber || 0)),
    [events]
  );

  const handleOnPress = async () => {
    const offerLink = await getOfferLink({
      offerId: offerData?.offer?.id,
      offerName: offerData?.offer?.name,
      reward: offerData?.offer?.reward,
      viewId: offerDetailsData?.viewId,
      gkViewId: offerDetailsData?.offerDetails?.viewId,
    });
    if (offerLink) {
      newRelicLog({
        message: 'Offer link clicked',
        eventName: 'app_offer_link_clicked',
        event: 'zbd-app-navigate-to-offer',
        amountSats: offerData?.offer?.reward,
        offerLink,
      });
      Linking.openURL(offerLink);
    }
  };

  const buttonLabel = useMemo(() => {
    if (events.length > 1) {
      const totalEventsReward = events.reduce((acc, e) => acc + (e.reward || 0), 0);
      return `Earn up to ${formatSats(totalEventsReward)} sats`;
    }
    const singleReward = details?.reward || 0;
    return `Earn ${formatSats(singleReward)} sats`;
  }, [details, events]);

  const paidDateText = useMemo(() => (paidAt ? formatDateTimeUserFriendly(paidAt) : ''), [paidAt]);

  const handleStatusDescriptionTest = useMemo(() => {
    if (isOfferCompleted && events.length) {
      return `Ended on ${formatDateTimeUserFriendly(details?.userCompletedAt)}`;
    }
    if (paidDateText) {
      return `Paid ${paidDateText}`;
    }
    return `Started on ${formatDateTimeUserFriendly(details?.startedAt)}`;
  }, [isOfferCompleted, events, paidDateText, details?.userCompletedAt, details?.startedAt]);

  return (
    <ScreenWrapperContainer testID={QUEST_DETAILS_ROUTE_WRAPPER_ID}>
      <NavBarContainer
        animated
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        isTransparentBackground
        title="Quest Details"
      />
      <TopPadding />

      <ContentScrollView>
        {brandName && (
          <HeaderContainer>
            {brandLogo && <OfferImage source={{ uri: brandLogo }} resizeMode={RESIZE_CONTAIN} />}
            <OfferTitleWrapper>
              <OfferTitle>{brandName}</OfferTitle>
              {!!brandHeadline && <OfferSubtitle>{brandHeadline}</OfferSubtitle>}
            </OfferTitleWrapper>
          </HeaderContainer>
        )}

        {events.length > 0 && <OfferEventsList events={sortedEvents} />}

        {isLoading ? (
          <Skeleton amount={3} height={120} marginTop={spacing.base * 3} gap={spacing.base * 3} />
        ) : (
          details?.startedAt && (
            <StatusOfferContainer>
              <StatusOfferInnerContainer>
                <StatusPill isCompleted={isOfferCompleted}>
                  {isOfferCompleted && (
                    <Icon name={ICONS.RMX_CHECKBOX_FILL} type={REMIX} color={colors.lime} size={16} />
                  )}
                  <StatusText>
                    {isOfferCompleted ? (
                      'Completed'
                    ) : (
                      <>
                        {formatRemainingTime({ targetDate: details?.deadline || '' })}
                        <RegularStatus>{' remaining'}</RegularStatus>
                      </>
                    )}
                  </StatusText>
                </StatusPill>

                <StatusDateText>{handleStatusDescriptionTest}</StatusDateText>
              </StatusOfferInnerContainer>
            </StatusOfferContainer>
          )
        )}

        {isLoading ? (
          <>
            <Skeleton amount={1} height={150} />
            <Skeleton amount={3} height={120} marginTop={spacing.base * 3} gap={spacing.base * 3} />
          </>
        ) : (
          <>
            <OfferSection title="Key Points" icon={ICONS.INFO} htmlContent={details?.keyPoints} />
            <OfferSection
              title="Offer Details"
              icon={ICONS.RMX_QUESTION}
              iconType={REMIX}
              htmlContent={details?.offerDetails}
            />
            <OfferSection title="Terms & Conditions" icon={ICONS.INFO} htmlContent={details?.termsAndDisclaimers} />
          </>
        )}
      </ContentScrollView>

      {!isLoading && !isOfferCompleted && (
        <ButtonWrapper>
          <Button
            loading={isLoadingLink}
            type={PRIMARY_BUTTON}
            label={buttonLabel}
            onPress={handleOnPress}
            image={bitcoinSideways}
          />
        </ButtonWrapper>
      )}
    </ScreenWrapperContainer>
  );
};
