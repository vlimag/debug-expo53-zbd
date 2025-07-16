import {
  DANGER_BUTTON,
  OVERLAY_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SIMPLE_BUTTON,
  SUCCESS_BUTTON,
  TERTIARY_BUTTON,
  TRANSPARENT_BUTTON,
  SECONDARY_TRANSPARENT_BUTTON,
  QUATERNARY_BUTTON,
  BORDERED_BUTTON,
  MAGIC_GREEN_BUTTON,
  MAGIC_BLUE_BUTTON,
  BLUE_BUTTON,
} from '../../../constants/buttons';
import { colors } from '../../../theme/colors';
import { GetThemeProps, ButtonTheme } from './types';

export const getButtonTheme: (...args: Array<any>) => any = ({
  type,
  theme,
  isDisabled,
}: GetThemeProps): ButtonTheme => {
  let typeIconColor;
  let typeLabelColor;
  let typeBackgroundColor;
  let typeBorderColor;
  let typeBorderRadius;

  switch (type) {
    case PRIMARY_BUTTON:
      typeIconColor = theme.colors.primaryButtonText;
      typeLabelColor = theme.colors.primaryButtonText;
      typeBackgroundColor = !isDisabled
        ? theme.colors.primaryButtonBackground
        : theme.colors.quaternaryButtonBackgroundDisabled;
      break;

    case SECONDARY_BUTTON:
      typeIconColor = theme.colors.secondaryButtonText;
      typeLabelColor = theme.colors.secondaryButtonText;
      typeBackgroundColor = theme.colors.secondaryButtonBackground;
      break;

    case TERTIARY_BUTTON:
      typeIconColor = theme.colors.tertiaryButtonText;
      typeLabelColor = theme.colors.tertiaryButtonText;
      typeBackgroundColor = theme.colors.tertiaryButtonBackground;
      break;

    // Sec Background on BTN
    case QUATERNARY_BUTTON:
      typeIconColor = theme.colors.primaryButtonText;
      typeLabelColor = theme.colors.primaryButtonText;
      typeBackgroundColor = !isDisabled
        ? theme.colors.primaryButtonBackground
        : theme.colors.quaternaryButtonBackgroundDisabled;
      break;

    case TRANSPARENT_BUTTON:
      typeIconColor = theme.colors.transparentButtonText;
      typeLabelColor = theme.colors.transparentButtonText;
      typeBackgroundColor = theme.colors.transparentButtonBackground;
      break;

    case SECONDARY_TRANSPARENT_BUTTON:
      typeIconColor = theme.colors.secondaryTransparentButtonText;
      typeLabelColor = theme.colors.secondaryTransparentButtonText;
      typeBackgroundColor = theme.colors.transparentButtonBackground;
      break;

    case SUCCESS_BUTTON:
      typeIconColor = theme.colors.successButtonText;
      typeLabelColor = theme.colors.successButtonText;
      typeBackgroundColor = theme.colors.successButtonBackground;
      break;

    case SIMPLE_BUTTON:
      typeIconColor = theme.colors.simpleButtonText;
      typeLabelColor = theme.colors.simpleButtonText;
      typeBackgroundColor = theme.colors.simpleButtonBackground;
      break;

    case DANGER_BUTTON:
      typeIconColor = theme.colors.dangerButtonText;
      typeLabelColor = theme.colors.dangerButtonText;
      typeBackgroundColor = theme.colors.dangerButtonBackground;
      break;

    case OVERLAY_BUTTON:
      typeIconColor = theme.colors.overlayButtonText;
      typeLabelColor = theme.colors.overlayButtonText;
      typeBackgroundColor = theme.colors.overlayButtonBackground;
      break;

    case BORDERED_BUTTON:
      typeLabelColor = theme.colors.borderedButtonText;
      typeBorderColor = theme.colors.borderedButtonBorderColor;
      break;

    case MAGIC_GREEN_BUTTON:
      typeIconColor = colors.dark;
      typeLabelColor = colors.dark;
      typeBackgroundColor = colors.lime;
      typeBorderColor = colors.dark;
      typeBorderRadius = 50;
      break;

    case MAGIC_BLUE_BUTTON:
      typeIconColor = colors.white;
      typeLabelColor = !isDisabled ? colors.white : 'rgba(248, 248, 255, 0.5)';
      typeBackgroundColor = colors.magicBlue;
      typeBorderRadius = 50;
      typeBackgroundColor = !isDisabled ? colors.magicBlue : theme.colors.magicBlueButtonBackgroundDisabled;
      break;

    case BLUE_BUTTON:
      typeIconColor = colors.white;
      typeLabelColor = !isDisabled ? colors.white : 'rgba(248, 248, 255, 0.5)';
      typeBackgroundColor = colors.magicBlue;
      typeBackgroundColor = !isDisabled ? colors.magicBlue : theme.colors.magicBlueButtonBackgroundDisabled;
      break;

    default:
      typeIconColor = theme.colors.simpleButtonText;
      typeLabelColor = theme.colors.simpleButtonText;
      typeBackgroundColor = theme.colors.simpleButtonBackground;
      break;
  }

  return {
    typeIconColor,
    typeLabelColor,
    typeBackgroundColor,
    typeBorderColor,
    typeBorderRadius,
  };
};
