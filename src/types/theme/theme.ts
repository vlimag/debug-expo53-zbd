export type ThemePropType = Record<string, string>;

export type ThemeColors = {
  light: ThemePropType;
  dark: ThemePropType;
};

export type ThemeRootType = {
  type: string;
  colors: Record<string, any>;
};
