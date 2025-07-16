export type ButtonTheme = {
  typeIconColor: string;
  typeLabelColor: string;
  typeBackgroundColor: string;
  typeBorderColor: string;
  typeBorderRadius: string;
};

export type GetThemeProps = {
  theme: any;
  type: string;
  isDisabled?: boolean;
};
