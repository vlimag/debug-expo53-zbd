import React, { memo, useCallback } from 'react';
import { useTheme } from 'styled-components';
import styled from 'styled-components/native';

// Utils
import { goBack, navigate } from '../router/navigation-service';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { Button } from '../components/atoms/button';
import { InfoIcon } from '../components/svg/info';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { BannerCard } from '../components/earn/custom-offers/banner-card';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Constants
import { spacing, typo } from '../theme';
import { CASH_APP_GUIDE_ROUTE } from '../constants/routes';
import { ICONS } from '../constants/icons';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Types
import { ButtonTypes } from '../types/components/atoms/button';
import { CustomOffersType } from '../types/launch-data';

const ContentContainer = styled.ScrollView`
  padding: ${spacing.base * 3}px;
  flex: 1;
`;

const SponsoredContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin-bottom: ${spacing.base}px;
`;

const SponsoredText = styled(PrimaryLabel)`
  font-size: ${typo.size.mini}px;
  color: ${({ theme }) => theme.colors.tertiaryText};
  margin-left: 4px;
  font-family: ${typo.main.semiBold};
`;

const ButtonWrapper = styled.View`
  padding: 20px;
`;

export const Content = styled.View`
  padding: 10px;
`;

const StyledButton = styled(Button)`
  border-color: ${({ theme }) => theme.colors.defaultText};
`;

const AlreadyHaveAccountText = styled(PrimaryLabel)`
  text-align: center;
  margin-bottom: ${spacing.base}px;
  font-size: ${typo.size.medium}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-family: ${typo.main.whyteBold};
`;

export const CashOutScreen = memo(({ route }: { route?: { params: { offer: CustomOffersType } } }) => {
  const theme = useTheme();
  const { params } = route;
  const { offer } = params || {};

  useAndroidBackButton();

  const handleAltAction = useCallback(() => {
    navigate(CASH_APP_GUIDE_ROUTE, {
      partner: {
        type: offer.title.toLowerCase(),
        name: offer.title,
        image: offer.icon_url,
        customOfferId: offer.id,
      },
    });
  }, [offer]);

  return (
    <ScreenWrapperContainer>
      <NavBarContainer leftIconOnPress={goBack} title="Cash Out" leftIconName={ICONS.ARROW_LEFT} />
      <TopPadding />
      <ContentContainer>
        <SponsoredContainer>
          <InfoIcon />
          <SponsoredText>Sponsored</SponsoredText>
        </SponsoredContainer>
        <BannerCard offer={offer} showBottomCTA />
      </ContentContainer>
      <ButtonWrapper>
        <AlreadyHaveAccountText>Already have a {offer?.title} account?</AlreadyHaveAccountText>
        <StyledButton
          type={ButtonTypes.BORDERED_BUTTON}
          label={`Cash out to ${offer?.title}`}
          textColor={theme.colors.textPrimary}
          onPress={handleAltAction}
        />
      </ButtonWrapper>
    </ScreenWrapperContainer>
  );
});
