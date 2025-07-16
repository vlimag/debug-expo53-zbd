import React, { useCallback, useEffect, useState } from 'react';
import { Image, ActivityIndicator } from 'react-native';
import { useTheme } from 'styled-components';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Utils and Services
import { navigate } from '../../router/navigation-service';

// Constants
import { spacing, typo } from '../../theme';
import { ICONS, REMIX } from '../../constants/icons';
import { EARN_ROUTE, WEB_VIEW_ROUTE } from '../../constants/routes';
import { RESIZE_CONTAIN } from '../../constants/image';
import { PRIMARY_BUTTON } from '../../constants/buttons';

// Actions
import { fetchBlog } from '../../actions/games';
import { clickMarketingCard } from '../../actions/mixpanel-specifics';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { usePreferences } from '../../hooks/query/usePreferences';
import { useAppDispatch } from '../../hooks/redux';
import { useScreen } from '../../hooks/useScreen';

// Components
import { SectionTitle } from '../section-title';
import { AnimatedTouchable } from '../animated-touchable';
import { Button } from '../atoms/button';

// Assets
import card1 from '../../assets/images/blog-new/card1.png';

// Selectors
import { selectGames } from '../../selectors/games';

const BlogWrapper = styled.View`
  margin: 0 auto 20px;
  flex: 1;
`;

const CardsWrapper = styled.View`
  margin-top: -20px;
`;

const CardWrapper = styled(AnimatedTouchable)`
  border-radius: 8px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background7};
  padding: 10px 14px;
  margin: 20px;
  margin-bottom: 0px;
`;

const CardImage = styled.Image<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 9}px;
`;

const CardTitle = styled.Text`
  margin-top: 10px;
  font-size: ${typo.size.medium3}px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
  line-height: 28px;
`;

const ButtonWrapper = styled.View`
  flex-direction: row;
`;

const LoaderWrapper = styled.View`
  margin-top: 20px;
`;

export const Blog = () => {
  const { screenWidth } = useScreen();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [imageHeight, setImageHeight] = useState(null);
  const { blog, blogError, blogLoading } = useSelector(selectGames);
  const [filtered, setFiltered] = useState([]);
  const { preferences } = usePreferences();
  useAndroidBackButton(() => navigate(EARN_ROUTE));
  const getBlog = useCallback(async () => await dispatch(fetchBlog()), []);

  useEffect(() => {
    const source = Image.resolveAssetSource(card1);

    if (source) {
      const scaleFactor = (screenWidth - spacing.base * 9) / source.width;
      const imageHeight = source.height * scaleFactor * 2;
      setImageHeight(imageHeight);
    }
  }, []);

  const fetchCallback = useCallback(() => {
    getBlog();
  }, []);

  useEffect(() => {
    fetchCallback();
  }, [fetchCallback]);

  useEffect(() => {
    if (!blog?.length) return;
    const filtered = blog.filter((item) => item.country.label === 'All' || item.country.label === preferences?.country);
    setFiltered(filtered);
  }, [blog]);

  const handleBlogPress = (article, index) => {
    dispatch(
      clickMarketingCard({
        tab: 'Discover',
        order: index + 1,
        placement: 'From the Blog',
        marketingCampaign: article.marketing_campaign,
      })
    );
    navigate(WEB_VIEW_ROUTE, {
      uri: article.ios_redirect_url,
    });
  };

  if (blogError) return null;

  return (
    <BlogWrapper>
      <SectionTitle
        label="From The Blog"
        customFontColor={theme.colors.textPrimary}
        customFontSize={typo.size.medium3}
        customFont={typo.main.whyteRegular}
        noBorderBottom
        customWrapperStyles={{ justifyContent: 'center' }}
      />
      {blogLoading ? (
        <LoaderWrapper>
          <ActivityIndicator />
        </LoaderWrapper>
      ) : (
        <>
          <CardsWrapper>
            {filtered.map((article, index) => (
              <CardWrapper key={index} onPress={() => handleBlogPress(article, index)}>
                <CardImage
                  $screenWidth={screenWidth}
                  src={article.image.url}
                  style={{
                    height: imageHeight || 100,
                  }}
                  resizeMode={RESIZE_CONTAIN}
                />
                <CardTitle>{article.title}</CardTitle>
              </CardWrapper>
            ))}
          </CardsWrapper>
          <ButtonWrapper>
            <Button
              style={{
                margin: 20,
                marginTop: 30,
                marginBottom: 40,
              }}
              wrapperStyles={{
                flex: 1,
              }}
              label="Read more"
              type={PRIMARY_BUTTON}
              onPress={() =>
                navigate(WEB_VIEW_ROUTE, {
                  uri: 'https://blog.zebedee.io/',
                })
              }
              icon={ICONS.RMX_SHARE}
              iconRight
              iconSize={16}
              iconPadding={5}
              iconType={REMIX}
            />
          </ButtonWrapper>
        </>
      )}
    </BlogWrapper>
  );
};
