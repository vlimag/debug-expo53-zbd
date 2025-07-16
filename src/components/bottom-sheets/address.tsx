import React, { ReactNode, useCallback, useMemo } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import { useTheme } from 'styled-components';

// Constants
import { typo, colors } from '../../theme';

// Assets
import sparkle from '../../assets/images/sparkle.png';
import lightningBlack from '../../assets/images/lightning-black.png';
import lightning from '../../assets/images/lightning.png';

// Utils
import { saveToClipboard } from '../../utils/clipboard';
import { toastSuccess } from '../../utils/toast';
import { navigate } from '../../router/navigation-service';

// Actions
import { clearBottomSheet } from '../../actions/in-app-bottom-sheet';

// Constants
import { RESIZE_COVER } from '../../constants/image';
import { ICONS, REMIX } from '../../constants/icons';
import { CHANGE_GAMERTAG } from '../../constants/routes';
import { DARK_THEME } from '../../constants/themes';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { Icon } from '../icon';

// Selectors
import { selectAccountUsername, selectUserLNAddress } from '../../selectors/account';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const MainWrapper = styled.View`
  padding-top: 44px;
  padding-bottom: 36px;
  background-color: ${({ theme }) => theme.colors.walletCards};
  border-radius: 20px;
`;

const SparkleContainer = styled.View`
  position: absolute;
  top: -18px;
  left: 25px;
`;

const Sparkle = styled(FastImage)`
  height: 35px;
  width: 35px;
`;

const TitleWrapper = styled.View`
  position: relative;
  margin: 0 auto;
  margin-bottom: 18px;
`;

const Title = styled.Text`
  font-size: 28px;
  font-family: ${typo.main.regular};
  line-height: 36px;
  padding-left: 50px;
  padding-right: 50px;
  text-align: center;
  color: ${({ theme }) => theme.colors.feedbackText};
  position: relative;
`;

const ItemsWrapper = styled.View`
  gap: 26px;
`;

const TextWrapper = styled.View`
  padding: 0px 40px;
`;

const ItemTitleWrapper = styled.View`
  gap: 6px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
`;

const ItemTitle = styled.Text`
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteBold};
  text-align: center;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const ItemDescription = styled(ItemTitle)`
  font-size: ${typo.size.middle}px;
  margin-top: 6px;
  font-family: ${typo.main.whyteRegular};
`;

const ItemWrapper = styled.View`
  padding: 0px 25px;
`;

const Button = styled(AnimatedTouchable)`
  background-color: ${colors.lime};
  border: 1px solid black;
  height: 46px;
  border-radius: 58px;
  align-items: center;
  justify-content: center;
  margin-top: 13px;
  position: relative;
`;

const CopyIcon = styled(Icon)`
  position: absolute;
  right: 10px;
`;

const ButtonText = styled.Text`
  width: 75%;
  text-align: center;
`;

const EditGamertagWrapper = styled(AnimatedTouchable)`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 28px;
`;

const EditGamertagText = styled.Text`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.bottomSheetActionText};
`;

const ITEMS = (
  itemOne: { address: ReactNode; onPress: () => void },
  itemTwo: { address: ReactNode; onPress: () => void }
) => [
  {
    title: 'Gamertag',
    description: 'Use to claim your Bitcoin from ZBD powered games.',
    text: itemOne.address,
    onPress: itemOne.onPress,
  },
  {
    title: 'Lightning Address',
    description: 'Send and receive Bitcoin over the Lightning Network.',
    text: itemTwo.address,
    onPress: itemTwo.onPress,
  },
];

export const AddressSheet = () => {
  const dispatch = useAppDispatch();
  const lnAddr = useSelector(selectUserLNAddress);
  const gamertag = useSelector(selectAccountUsername);
  const theme = useTheme();

  const handleCopyToClipboard = useCallback(async (text: string, message: string) => {
    await saveToClipboard(text);
    toastSuccess(message);
  }, []);

  const items = useMemo(
    () =>
      ITEMS(
        {
          address: gamertag,
          onPress: () => handleCopyToClipboard(gamertag, 'Gamertag copied to clipboard'),
        },
        {
          address: lnAddr,
          onPress: () => handleCopyToClipboard(lnAddr, 'Lightning Address copied to clipboard'),
        }
      ).map(({ title, description, text, onPress }, index) => (
        <ItemWrapper key={title}>
          <TextWrapper>
            <ItemTitleWrapper>
              {index === 1 && (
                <FastImage
                  style={{
                    width: 9,
                    height: 12,
                  }}
                  source={theme.type === DARK_THEME ? lightning : lightningBlack}
                />
              )}
              <ItemTitle>{title}</ItemTitle>
            </ItemTitleWrapper>
            <ItemDescription>{description}</ItemDescription>
          </TextWrapper>
          <Button onPress={onPress}>
            <ButtonText numberOfLines={1}>{text}</ButtonText>
            <CopyIcon name={ICONS.CLIPBOARD} size={21} color={colors.dark} />
          </Button>
        </ItemWrapper>
      )),
    [lnAddr]
  );

  const navigateEditGamertag = useCallback(() => {
    dispatch(clearBottomSheet());
    navigate(CHANGE_GAMERTAG);
  }, []);

  return (
    <MainWrapper>
      <TitleWrapper>
        <SparkleContainer>
          <Sparkle source={sparkle} resizeMode={RESIZE_COVER} />
        </SparkleContainer>
        <Title>Your Gamertag & Lightning Address</Title>
      </TitleWrapper>
      <ItemsWrapper>{items}</ItemsWrapper>
      <EditGamertagWrapper onPress={navigateEditGamertag}>
        <Icon name={ICONS.RMX_PENCIL} size={16} color={theme.colors.bottomSheetActionText} type={REMIX} />
        <EditGamertagText>Edit gamertag</EditGamertagText>
      </EditGamertagWrapper>
    </MainWrapper>
  );
};
