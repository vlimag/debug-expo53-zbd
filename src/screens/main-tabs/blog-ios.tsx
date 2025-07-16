import React, { useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { ScrollView } from 'react-native-gesture-handler';

// Utils and Services
import { navigate, openProfile } from '../../router/navigation-service';

// Constants
import { Z_TITLE } from '../../constants/navigation';
import { EARN_ROUTE } from '../../constants/routes';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

// Components
import { SocialSection } from '../../components/gaming/social-section';
import { TopPadding } from '../../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { RedirectionContainer } from '../../containers/redirection';
import { Blog } from '../../components/gaming/blog';
import { FeaturedCarousel } from '../../components/gaming/featured-carousel';
import { CoinLoader } from '../../components/common/coin-loader';
import { ZBDTapeFooter } from '../../components/common/zbd-tape-footer';

const PAGE_TITLE = Z_TITLE;
const LoadingWrapper = styled.View`
  height: 100%;
  width: 100%;
  position: absolute;
  background-color: ${({ theme }) => theme.colors.background};
  z-index: 2;
  padding-top: 180px;
`;

export const BlogIOS = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const theme = useTheme();
  useAndroidBackButton(() => navigate(EARN_ROUTE));

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer
      showActivityButton
      title={PAGE_TITLE}
      navbarWrapperStyles={{
        width: '100%',
        borderBottomWidth: 0,
      }}
      leftIconOnPress={() => openProfile()}
      leftIconColor={theme.colors.navbarIcon}
    />
  );

  return (
    <ScreenWrapperContainer>
      {renderNavBar()}

      <ScrollView
        contentContainerStyle={{
          position: 'relative',
          paddingBottom: 70,
        }}
      >
        {loading && (
          <LoadingWrapper>
            <CoinLoader />
          </LoadingWrapper>
        )}
        <TopPadding />
        <FeaturedCarousel setReady={() => setLoading(false)} />
        <Blog />
        <SocialSection />
        {!loading && <ZBDTapeFooter />}
      </ScrollView>
      <RedirectionContainer />
    </ScreenWrapperContainer>
  );
};
