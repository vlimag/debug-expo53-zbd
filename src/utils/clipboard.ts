import Clipboard from '@react-native-clipboard/clipboard';
import { toastInfo } from './toast';

export const saveToClipboard: (...args: Array<any>) => any = async (value: string, message: string) => {
  await Clipboard.setString(value);
  message && toastInfo(message);
};

export const readFromClipboard: (...args: Array<any>) => any = async () => Clipboard.getString();
