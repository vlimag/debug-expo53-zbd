import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';

// Utils
import * as clipboard from '../../utils/clipboard';
import * as toast from '../../utils/toast';
import {
  successActionUrlClick,
  localSetLnurlPaidStuff,
  localGetLnurlPaidStuff,
  getDescription,
  getImageDataURI,
  getIdentifierUsername,
  makePayerData,
  decipherAES,
  LnurlPaidStuff,
} from '../../utils/lnurl';

// Constants
import { LNURL_PAID_STUFF } from '../../constants/lnurl';
import { GAMERTAG_SUFFIX } from '../../constants/user';

jest.mock('@react-native-async-storage/async-storage');
jest.mock('react-native/Libraries/Linking/Linking', () => ({
  canOpenURL: jest.fn(),
  openURL: jest.fn(),
}));
jest.mock('../../utils/clipboard');
jest.mock('../../utils/toast');

describe('LNURL Utils', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should open URL if it starts with http and is supported', async () => {
    const url = 'https://example.com';
    (Linking.canOpenURL as jest.Mock).mockResolvedValue(true);

    await successActionUrlClick(url);

    expect(Linking.canOpenURL).toHaveBeenCalledWith(url);
    expect(Linking.openURL).toHaveBeenCalledWith(url);
  });

  it('should show error toast if URL is not supported', async () => {
    const url = 'https://example.com';
    (Linking.canOpenURL as jest.Mock).mockResolvedValue(false);

    await successActionUrlClick(url);

    expect(Linking.canOpenURL).toHaveBeenCalledWith(url);
    expect(toast.toastError).toHaveBeenCalledWith('Cannot open URLs of this type. Try again.');
  });

  it('should copy to clipboard and show success toast if URL does not start with http', async () => {
    const url = 'lightning:example';

    await successActionUrlClick(url);

    expect(clipboard.saveToClipboard).toHaveBeenCalledWith(url);
    expect(toast.toastSuccess).toHaveBeenCalledWith('Copied to clipboard.');
  });
  it('should set LNURL paid stuff in AsyncStorage', async () => {
    const txId = 'tx123';
    const data: LnurlPaidStuff = {
      domain: 'example.com',
      metadata: { key: 'value' },
    };

    await localSetLnurlPaidStuff(txId, data);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(`${txId}:${LNURL_PAID_STUFF}`, JSON.stringify(data));
  });

  it('should get LNURL paid stuff from AsyncStorage', async () => {
    const txId = 'tx123';
    const data: LnurlPaidStuff = {
      domain: 'example.com',
      metadata: { key: 'value' },
    };
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(data));

    const result = await localGetLnurlPaidStuff(txId);

    expect(AsyncStorage.getItem).toHaveBeenCalledWith(`${txId}:${LNURL_PAID_STUFF}`);
    expect(result).toEqual(data);
  });

  it('should return null if AsyncStorage item is not found', async () => {
    const txId = 'tx123';
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    const result = await localGetLnurlPaidStuff(txId);

    expect(result).toBeNull();
  });

  it('should return null if AsyncStorage item is invalid JSON', async () => {
    const txId = 'tx123';
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue('invalid json');

    const result = await localGetLnurlPaidStuff(txId);

    expect(result).toBeNull();
  });

  +it('should return description from decoded metadata', () => {
    const decodedMetadata: Array<[string, string]> = [
      ['text/plain', 'Test description'],
      ['image/png', 'base64image'],
    ];

    const result = getDescription(decodedMetadata);

    expect(result).toBe('Test description');
  });

  it('should return empty string if no description is found', () => {
    const decodedMetadata: Array<[string, string]> = [['image/png', 'base64image']];

    const result = getDescription(decodedMetadata);

    expect(result).toBe('');
  });

  it('should return image data URI from decoded metadata', () => {
    const decodedMetadata: Array<[string, string]> = [
      ['text/plain', 'Test description'],
      ['image/png', 'base64image'],
    ];

    const result = getImageDataURI(decodedMetadata);

    expect(result).toBe('data:image/png,base64image');
  });

  it('should return null if no image is found', () => {
    const decodedMetadata: Array<[string, string]> = [['text/plain', 'Test description']];

    const result = getImageDataURI(decodedMetadata);

    expect(result).toBeNull();
  });

  it('should return username from text/identifier', () => {
    const decodedMetadata: Array<[string, string]> = [['text/identifier', 'user@example.com']];

    const result = getIdentifierUsername(decodedMetadata);

    expect(result).toBe('user');
  });

  it('should return username from text/email if text/identifier is not present', () => {
    const decodedMetadata: Array<[string, string]> = [['text/email', 'user@example.com']];

    const result = getIdentifierUsername(decodedMetadata);

    expect(result).toBe('user');
  });

  it('should return undefined if no identifier or email is found', () => {
    const decodedMetadata: Array<[string, string]> = [['text/plain', 'Test description']];

    const result = getIdentifierUsername(decodedMetadata);

    expect(result).toBeUndefined();
  });

  it('should return payer data with name and identifier', () => {
    const spec = { identifier: true, name: true };
    const username = 'testuser';

    const result = makePayerData(spec, username);

    expect(result).toEqual({
      name: 'testuser',
      identifier: `testuser${GAMERTAG_SUFFIX}`,
    });
  });

  it('should return payer data with only name', () => {
    const spec = { identifier: false, name: true };
    const username = 'testuser';

    const result = makePayerData(spec, username);

    expect(result).toEqual({
      name: 'testuser',
    });
  });

  it('should return null if no payer data is required', () => {
    const spec = { identifier: false, name: false };
    const username = 'testuser';

    const result = makePayerData(spec, username);

    expect(result).toBeNull();
  });

  it('should return ciphertext if no preimage is provided', () => {
    const ciphertext = 'encrypted';
    const iv = 'iv';
    const preimage = null;

    const result = decipherAES(ciphertext, iv, preimage);

    expect(result).toBe(ciphertext);
  });
});
