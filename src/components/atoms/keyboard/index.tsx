import React, { useEffect } from 'react';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';

// Utils
import { isIphoneX } from '../../../utils/iphone-x';

// Components
import { NumberKeyboardButton } from './keyboard-button';

// Constants
import { ICONS } from '../../../constants/icons';
import { FIAT_UNIT } from '../../../constants/units';
import { DOT, ZERO } from '../../../constants/keyboard';

// Actions
import { setKeyboardAmount, deleteKeyboardAmount, resetKeyboardData } from '../../../actions/keyboard';

// Hooks
import { useAppDispatch } from '../../../hooks/redux';

const KeyboardWrapper = styled.View`
  flex-wrap: wrap;
  flex-direction: row;
`;

const ItemWrapper = styled.View`
  width: 33.3%;
  align-items: center;
  justify-content: center;
`;

type Props = {
  unit: string;
  amount?: number;
  shouldShake?: boolean;
  customScale?: number;
  setShouldShake?: (...args: Array<any>) => any;
  CustomTouchable?: any;
  customStyle?: Record<string, any>;
  customBorderColor?: string;
  handleShake?: (...args: Array<any>) => any;
  setKeyboardAmount: (...args: Array<any>) => any;
};

export const Keyboard = ({
  unit,
  shouldShake,
  customScale,
  setShouldShake,
  CustomTouchable,
  customStyle = {},
  customBorderColor,
  setKeyboardAmount: setKeyboardAmountAux,
  handleShake,
}: Props) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();

  useEffect(() => {
    if (shouldShake) {
      handleShake?.();
      setTimeout(() => setShouldShake?.(false), 1000);
    }
  }, [shouldShake, setShouldShake]);
  const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const usdActions = [
    {
      value: DOT,
      action: () => addKey(DOT),
    },
    {
      value: ZERO,
      action: () => addKey(ZERO),
    },
    {
      icon: ICONS.RMX_DELETE,
      action: () => dispatch(deleteKeyboardAmount()),
    },
  ];
  const satsActions = [
    {
      icon: ICONS.RMX_CLOSE,
      action: () => dispatch(resetKeyboardData()),
    },
    {
      value: ZERO,
      action: () => addKey(ZERO),
    },
    {
      icon: ICONS.RMX_DELETE,
      action: () => dispatch(deleteKeyboardAmount()),
    },
  ];
  let keyboard = [];
  const additionalActions = unit === FIAT_UNIT ? usdActions : satsActions;
  numbers.forEach((n: string) => {
    keyboard.push({
      value: n,
      action: () => addKey(n),
    });
  });
  keyboard = [...keyboard, ...additionalActions];

  const getTestID = (num: string) => {
    switch (num) {
      case '1':
        return 'SNAP_newRequestNumber1';

      case '5':
        return 'SNAP_newRequestNumber5';

      case '0':
        return 'SNAP_newRequestNumber0';

      default:
    }
  };

  const addKey: (...args: Array<any>) => any = (n: string) => {
    const response = setKeyboardAmountAux ? setKeyboardAmountAux(n) : dispatch(setKeyboardAmount(n));

    if (response && response.shake) handleShake?.();
  };

  return (
    <>
      <KeyboardWrapper
        testID="keyboard"
        style={[
          {
            borderBottomColor: customBorderColor || theme?.colors?.requestKeyboardBorderBottom,
            marginBottom: isIphoneX() ? 35 : 0,
          },
          customStyle,
        ]}
      >
        {keyboard.map((item: Record<string, any>) => (
          <ItemWrapper
            key={item.value || item.icon}
            testID={getTestID(item.value)}
            style={[
              {
                borderColor: customBorderColor || theme?.colors?.requestKeyboardBorder,
              },
            ]}
          >
            <NumberKeyboardButton {...item} customScale={customScale} CustomTouchable={CustomTouchable} />
          </ItemWrapper>
        ))}
      </KeyboardWrapper>
    </>
  );
};
