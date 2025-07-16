import { SafeAreaView, Platform, TouchableOpacity } from 'react-native';
import React from 'react';
import styled from 'styled-components/native';

// Components
import { Icon } from '../icon';

// Constants
import { colors, typo } from '../../theme';
import { PLATFORM_IOS } from '../../constants/platform';
import { LIGHT_THEME } from '../../constants/themes';
import { ICONS } from '../../constants/icons';
import { GENERIC_NOTIFICATION_CLOSE_BUTTON_TEST_ID } from '../../constants/tests';

const marginTop = Platform.OS === PLATFORM_IOS ? '48px' : '20px';

const NotifierContent = styled.View`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-direction: row;
  padding: 8px 18px 8px 10px;
`;

const NotifierStyledWrapper = styled(SafeAreaView)`
  margin: ${`${marginTop} 20px 0 20px`};
  border-radius: 100px;
  border: 3px solid transparent;
  z-index: 500000;
  background-color: ${({ theme, $bgColor }) =>
    $bgColor || (theme.type === LIGHT_THEME ? colors.white : colors.darkGray5)};
  align-items: center;
  flex-flow: row;
  justify-content: space-around;
  padding-left: 8px;
  padding-right: 24px;
`;

const NotifierText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: 13px;
  line-height: 15px;
  text-align: left;
  letter-spacing: 0.25px;
  color: ${({ theme }) => theme.colors.toastAlertText};
`;

const NotifierTextBold = styled(NotifierText)`
  font-family: ${typo.main.whyteBold};
`;

const IconWrapper = styled.Text`
  border-radius: 50px;
  height: 23px;
  width: 23px;
  line-height: 25px;
  text-align: center;
  background-color: ${colors.red};
  font-family: ${typo.main.whyteBold};
  color: ${colors.white};
  font-size: 18px;
`;

const TextWrapper = styled.Text`
  padding-left: 8px;
  margin-top: 4px;
`;

type Props = {
  boldPrefix?: string;
  text: string;
  bgColor?: string;
  onClose?: () => void;
};

export const GenericNotification = ({ boldPrefix, text, bgColor, onClose }: Props) => {
  return (
    <NotifierStyledWrapper $bgColor={bgColor}>
      <NotifierContent>
        <IconWrapper>!</IconWrapper>
        <TextWrapper $rightPadding={!!onClose}>
          {boldPrefix && <NotifierTextBold>{boldPrefix} </NotifierTextBold>}
          <NotifierText>{text}</NotifierText>
        </TextWrapper>
      </NotifierContent>
      {onClose && (
        <TouchableOpacity testID={GENERIC_NOTIFICATION_CLOSE_BUTTON_TEST_ID} onPress={onClose}>
          <Icon name={ICONS.CLOSE} size={18} />
        </TouchableOpacity>
      )}
    </NotifierStyledWrapper>
  );
};
