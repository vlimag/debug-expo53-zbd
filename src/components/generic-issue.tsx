import React, { ReactNode, useMemo } from 'react';
import { Platform, SafeAreaView, Image, ScrollView } from 'react-native';
import Constants from 'expo-constants';
import styled from 'styled-components/native';

// Components
import { Button } from './atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from './atoms/top-padding';

// Constants
import { ICONS } from '../constants/icons';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import { GENERIC_ISSUE_WRAPPER } from '../constants/tests';
import { colors, typo, spacing } from '../theme';

// Assets
import Suspended from '../assets/images/auth/suspended.png';

// Utils
import { goBack, navigate } from '../router/navigation-service';

// Types
import { ButtonProps, ButtonTypes } from '../types/components/atoms/button';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

const Wrapper = styled(SafeAreaView)`
  flex: 1;
  background-color: ${colors.lightGray11};
`;

const InnerWrapper = styled.View`
  position: relative;
  padding: ${60 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight : 0)}px ${spacing.base * 3}px
    ${spacing.base * 3}px;
  flex: 1;
`;

const ImageWrapper = styled(Image)`
  width: 100%;
  aspect-ratio: 1;
  height: auto;
  width: 115px;
  margin: 0 auto;
`;

const Title = styled.Text`
  text-align: center;
  color: ${colors.dark};
  font-size: 24px;
  font-family: ${typo.main.regular};
  line-height: 27px;
  margin-top: 5px;
`;

const Description = styled.Text`
  color: ${colors.dark};
  font-size: ${typo.size.middle}px;
  line-height: 20px;
  font-family: ${typo.main.regular};
  text-align: center;
  margin-top: ${2 * spacing.base}px;
`;

const Box = styled.View`
  background-color: ${colors.white};
  border-radius: 8px;
  width: 100%;
  padding: 26px;
  padding-top: 10px;
`;

const FooterButtonsWrapper = styled.View`
  margin-top: ${spacing.regular * 2}px;
`;

type Props = {
  isFingerprintIssue?: boolean;
  buttonOnClick?: () => void;
  ableToNavigateBack?: boolean;
  title: string;
  description: ReactNode;
  buttonLabel?: string;
  buttonAtTheBottom?: boolean;
  buttonIsLoading?: boolean;
  children?: ReactNode;
  buttonProps?: Partial<ButtonProps>;
  customBackRoute?: string;
};

export const GenericIssue = ({
  isFingerprintIssue,
  buttonOnClick,
  ableToNavigateBack,
  title,
  description,
  buttonLabel,
  buttonAtTheBottom,
  buttonIsLoading,
  children = null,
  buttonProps = {},
  customBackRoute,
}: Props) => {
  useAndroidBackButton(customBackRoute ? () => navigate(customBackRoute) : undefined, !ableToNavigateBack);
  const button = useMemo(
    () =>
      buttonOnClick ? (
        <Button
          isLoading={buttonIsLoading}
          type={ButtonTypes.MAGIC_BLUE_BUTTON}
          onPress={buttonOnClick}
          label={buttonLabel}
          {...buttonProps}
        ></Button>
      ) : null,
    [buttonOnClick, buttonIsLoading]
  );

  return (
    <Wrapper testID={GENERIC_ISSUE_WRAPPER}>
      {Platform.OS === PLATFORM_ANDROID && <TopPadding />}
      {ableToNavigateBack && (
        <NavBarContainer
          iosBackButtonColor={colors.offBlack2}
          titleColor={colors.offBlack2}
          title="Back"
          isTransparentBackground
          leftIconName={ICONS.ARROW_LEFT}
          leftIconOnPress={customBackRoute ? () => navigate(customBackRoute) : goBack}
          leftIconColor={colors.offBlack2}
        />
      )}
      <InnerWrapper>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            display: 'flex',
            justifyContent: isFingerprintIssue ? undefined : 'space-between',
          }}
        >
          <Box>
            <ImageWrapper source={Suspended} resizeMode="contain" />
            <Title>{title}</Title>
            <Description>{description}</Description>
            {children}
          </Box>
          {buttonAtTheBottom ? <FooterButtonsWrapper>{button}</FooterButtonsWrapper> : button}
        </ScrollView>
      </InnerWrapper>
    </Wrapper>
  );
};
