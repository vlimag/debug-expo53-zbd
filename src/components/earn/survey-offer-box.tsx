import React, { useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';

// Constants
import { CSSProperties } from 'styled-components';
import { colors, spacing, typo } from '../../theme';
import { BITLABS_ROUTE } from '../../constants/routes';
import { DARK_THEME } from '../../constants/themes';
import { ANALYTICS_EVENTS } from '../../constants/analytics';

// Utils
import { formatCommasOnly } from '../../utils/amounts';
import { navigate } from '../../router/navigation-service';

// Actions
import { showOfferwall } from '../../actions/mixpanel-specifics';

// Assets
import bitlabsOfferBox from '../../assets/images/earn/bitlabs-cart.png';
import coinSurvey from '../../assets/images/earn/survey-coin.png';

// Types
import { TrackOfferwallEarnCard } from '../../types/analytics';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

export const Container = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: ${spacing.base}px;
  border-radius: 10px;
  background-color: ${({ $theme, $inverseColor }) =>
    $inverseColor && $theme.type === DARK_THEME
      ? colors.offBlack4
      : $inverseColor
      ? $theme.colors.offerSats
      : $theme.colors.offerBg};
`;

const CoinContainer = styled.View`
  display: flex;
  align-items: center;
  border: 1px solid black;
  flex-direction: row;
  justify-content: center;
  border-radius: 5px;
  background-color: ${({ $theme, $inverseColor }) =>
    $inverseColor && $theme.type !== DARK_THEME ? $theme.colors.offerBg : $theme.colors.offerSats};
  padding: 3px;
`;

const StyledImage = styled(FastImage)`
  width: 26px;
  height: 26px;
  margin-right: 10px;
`;

const InfoContainer = styled.View`
  flex: 1;
`;

const TitleText = styled.Text`
  font-weight: bold;
  font-size: 16px;
  font-family: ${typo.main.whyteBold};
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const SubInfoContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

const SubInfoText = styled.Text`
  color: ${({ $theme }) => $theme.colors.textPrimary};
  padding-right: 12px;
`;

const AmountText = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-size: 12px;
`;

const SatsText = styled.Text`
  font-size: 10px;
`;

const CoinImage = styled(FastImage)`
  width: 15px;
  height: 15px;
  margin-right: 3px;
`;

type Props = {
  image?: FastImageProps['source'];
  icon?: string;
  name: string;
  title?: string;
  amount?: number;
  time?: number;
  inverseColor?: boolean;
  isContest?: boolean;
  imageStyle?: CSSProperties;
  onClick?: () => void;
};

export const SurveyOfferBox = ({
  image = bitlabsOfferBox,
  icon,
  name,
  amount,
  time,
  inverseColor,
  isContest = false,
  imageStyle,
  onClick,
}: Props) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const [svgContent, setSvgContent] = useState(null);

  const goToBitlabs = () => {
    dispatch(
      showOfferwall({
        offerWall: ANALYTICS_EVENTS.PROVIDER.BITLABS,
        nativeDetails: name,
        nativeAmount: amount,
        earnCard: isContest ? undefined : TrackOfferwallEarnCard.BITLABS,
      })
    );
    navigate(BITLABS_ROUTE);
  };

  useEffect(() => {
    if (theme.type === DARK_THEME && svgContent) {
      setSvgContent(svgContent.replace(/#111b1f/g, '#ffffff'));
    }
  }, [svgContent, theme]);

  useEffect(() => {
    if (!icon) return;
    fetch(icon)
      .then((response) => response.text())
      .then(setSvgContent)
      .catch(console.error);
  }, [icon]);
  if (amount && amount < 1) return;
  return (
    <Container onPress={onClick ?? goToBitlabs} $theme={theme} $inverseColor={inverseColor}>
      <StyledImage style={imageStyle} source={image} />
      <InfoContainer>
        {time && <TitleText $theme={theme}>{time} mins</TitleText>}
        <SubInfoContainer>
          <SubInfoText numberOfLines={2} $theme={theme}>
            {name}
          </SubInfoText>
        </SubInfoContainer>
      </InfoContainer>
      <CoinContainer $theme={theme} $inverseColor={inverseColor}>
        <CoinImage source={coinSurvey} />
        {amount && <AmountText>{`${formatCommasOnly(amount)}`}</AmountText>}
        {amount && <SatsText> sats</SatsText>}
      </CoinContainer>
    </Container>
  );
};
