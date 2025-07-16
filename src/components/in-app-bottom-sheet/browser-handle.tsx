import React from 'react';
import { Share, TouchableOpacity } from 'react-native';
import styled from 'styled-components/native';

// Components
import { Icon } from '../icon';

// Constants
import { ICONS } from '../../constants/icons';

// Utils
import { toastError } from '../../utils/toast';
import { spacing, typo } from '../../theme';

const Wrapper = styled.View`
  border-top-width: 2px;
  border-left-width: 2px;
  border-right-width: 2px;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  padding: ${spacing.base * 2}px;
  border-color: ${({ theme }) => theme.colors.neutralBorderBottomSheet};
  background-color: ${({ theme }) => theme.colors.bottomSheetBackgroundColor};
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.walletHeaderText};
  font-size: ${typo.size.small}px;
  font-family: ${typo.main.bold};
  text-align: center;
`;

export const BrowserHandle = ({ theme, title, isShareButtonVisible, handleClosePress, url }: any) => {
  const renderTitle = (text) => {
    if (text.length < 30) return text;
    return `${text.substring(0, 30)}...`;
  };

  const handleShareLink = async (message) => {
    if (!isShareButtonVisible) return;

    try {
      await Share.share({
        message,
      });
    } catch (error) {
      toastError('Sharing did not work. Please try again.');
    }
  };

  return (
    <Wrapper theme={theme}>
      <TouchableOpacity onPress={handleClosePress}>
        <Icon size={20} name={ICONS.CLOSE} color={theme.colors.walletHeaderText} />
      </TouchableOpacity>
      <Title theme={theme}>{renderTitle(title)}</Title>
      <TouchableOpacity onPress={() => handleShareLink(url)}>
        {isShareButtonVisible && <Icon size={20} name={ICONS.SHARE_2} color={theme.colors.walletHeaderText} />}
      </TouchableOpacity>
    </Wrapper>
  );
};
