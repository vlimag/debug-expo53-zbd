import React, { useCallback, useMemo } from 'react';
import styled from 'styled-components/native';

// Constants
import { colors, spacing, typo } from '../theme';
import { CHOOSE_AMOUNT_ROUTE } from '../constants/routes';
import { CREATE_INVOICE_KEYBOARD_TYPE } from '../constants/keyboard';
import { SEND_PAYMENT_HOME_BTN } from '../constants/tests';
import { ICONS } from '../constants/icons';

// Components
import { AnimatedTouchable } from '../components/animated-touchable';
import { Icon } from '../components/icon';

// Actions
import { setKeyboardKind } from '../actions/keyboard';

// Services
import { navigateCloseSheet } from './navigation-service';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const ActionButtonsContainer = styled.View`
  flex-direction: row;
  gap: ${spacing.base * 2}px;
  position: relative;
  width: 100%;
  padding: 0 9px;
  margin-bottom: 10px;
`;

const ActionButton = styled(AnimatedTouchable)`
  height: 36px;
  border: 1px solid black;
  border-radius: 50px;
  align-items: center;
  justify-content: center;
  gap: 17px;
  background-color: ${({ theme }) => theme?.colors.walletCards};
  flex-grow: 1;
  flex-direction: row;
  position: relative;
  width: 46%;
`;

const ArrowWrapper = styled.View`
  width: 26px;
  height: 26px;
  align-items: center;
  justify-content: center;
  position: absolute;
  right: 5px;
  background-color: ${colors.darkBlue};
  border-radius: 50px;
`;

const Text = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteBold};
  transform: translateX(-10px);
`;

const ACTION_BUTTONS = (send: () => void, receive: () => void) => [
  { text: 'Send', onPress: send, testID: SEND_PAYMENT_HOME_BTN, accessibilityLabel: SEND_PAYMENT_HOME_BTN },
  { text: 'Receive', onPress: receive },
];

export const BuySellBtcButtons = () => {
  const dispatch = useAppDispatch();

  const navigate = useCallback((pay?: boolean) => {
    dispatch(setKeyboardKind(CREATE_INVOICE_KEYBOARD_TYPE));
    navigateCloseSheet(CHOOSE_AMOUNT_ROUTE, pay ? { onlyShowPay: true } : { onlyShowReceive: true });
  }, []);

  const buttons = useMemo(
    () =>
      ACTION_BUTTONS(
        () => navigate(true),
        () => navigate(false)
      ).map(({ text, onPress, testID, accessibilityLabel }, index) => (
        <ActionButton key={text} onPress={onPress} testID={testID} accessibilityLabel={accessibilityLabel}>
          <Text>{text}</Text>
          <ArrowWrapper>
            <Icon
              name={ICONS.ARROW_UP}
              size={15}
              color={colors.white}
              style={{
                transform: index === 1 ? [{ rotate: '180deg' }] : undefined,
                marginLeft: index === 0 ? 2 : 1,
              }}
            />
          </ArrowWrapper>
        </ActionButton>
      )),
    [navigate]
  );

  return <ActionButtonsContainer>{buttons}</ActionButtonsContainer>;
};
