import { ViewStyle } from 'react-native';
import { VoucherType } from '../wallet/voucher';

export type SuccessActionScreenProps = {
  type: string;
  route: {
    params: Partial<{
      voucher: VoucherType;
      backupCodes: Array<string>;
      preimage: string;
      bot: string;
      returnLink?: string;
      successAction: {
        tag: string;
        message: string;
        description: string;
        url: string;
        ciphertext: string;
        iv: string;
      };
      wrapperStyles: ViewStyle;
      titleStyles: ViewStyle;
      BottomComponent: any;
      customTitle: string;
      buttonStyles: ViewStyle;
      buttonType: string;
      renderTopGraphic: boolean;
      staticCheckImage: boolean;
    }>;
  };
  theme: Record<string, any>;
  account: Record<string, any>;
  navigation: Record<string, any>;
  fetchWallet: (...args: Array<any>) => any;
  resetKeyboardData: (...args: Array<any>) => any;
  resetKeyboardForm: (...args: Array<any>) => any;
  setHasRenderedScreen: (...args: Array<any>) => any;
};
