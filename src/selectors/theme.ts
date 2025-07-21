import { LIGHT_THEME } from '../constants/themes';
import { themes } from '../theme/themes';
import { ThemePropType } from '../types/theme/theme';

export const selectTheme = (state: ThemePropType) => {
  return state.theme || {
    type: LIGHT_THEME,
    colors: themes.light,
  };
};
