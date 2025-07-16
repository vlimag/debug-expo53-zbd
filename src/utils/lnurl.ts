/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Linking } from 'react-native';
import aesjs from 'aes-js';
import Base64 from 'base64-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LNURL_PAID_STUFF } from '../constants/lnurl';
import { GAMERTAG_SUFFIX } from '../constants/user';
import { toastSuccess, toastError } from './toast';
import { saveToClipboard } from './clipboard';

export type LnurlPaidStuff = {
  domain: string;
  username?: string | null | undefined;
  metadata: Record<string, any>;
  chosenComment?: string | null | undefined;
  successAction?: Record<string, any>;
  preimage?: string;
};

export const successActionUrlClick = async (url: string) => {
  if (url) {
    if (url?.startsWith('http')) {
      Linking.canOpenURL(url).then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          toastError('Cannot open URLs of this type. Try again.');
        }
      });
    } else {
      await saveToClipboard(url);
      toastSuccess('Copied to clipboard.');
    }
  }
};

export const localSetLnurlPaidStuff = (txId: string, data: LnurlPaidStuff): any =>
  AsyncStorage.setItem(`${txId}:${LNURL_PAID_STUFF}`, JSON.stringify(data));

export const localGetLnurlPaidStuff = async (txId: string): Promise<LnurlPaidStuff | null | undefined> => {
  const val = await AsyncStorage.getItem(`${txId}:${LNURL_PAID_STUFF}`);

  if (val) {
    try {
      return JSON.parse(val) as LnurlPaidStuff;
    } catch (err) {
      /* do nothing */
    }
  }

  return null;
};

export function getDescription(decodedMetadata: Array<[string, string]>): string {
  const description = decodedMetadata.find(([mime]) => mime === 'text/plain');

  if (description) {
    return description[1];
  }

  return '';
}
export function getImageDataURI(decodedMetadata: Array<[string, string]>): string | null | undefined {
  const image = decodedMetadata.find(([mime]) => mime.split('/')[0] === 'image');

  if (image) {
    return `data:${image[0]},${image[1]}`;
  }

  return null;
}
export function getIdentifierUsername(decodedMetadata: Array<[string, string]>): string | null | undefined {
  const entry =
    decodedMetadata.find(([mime]) => mime === 'text/identifier') ||
    decodedMetadata.find(([mime]) => mime === 'text/email');

  if (entry && entry.length === 2 && typeof entry[1] === 'string') {
    return entry[1].split('@')[0];
  }

  return undefined;
}
export function makePayerData(
  spec: {
    identifier: any;
    name: any;
  },
  username: string
):
  | {
      identifier?: string;
      name?: string;
    }
  | null
  | undefined {
  const payer: {
    name?: string;
    identifier?: string;
  } = {};

  if (spec.name) {
    payer.name = username;
  }

  if (spec.identifier) {
    payer.identifier = `${username}${GAMERTAG_SUFFIX}`;
  }

  return payer.identifier || payer.name ? payer : null;
}
export function decipherAES(ciphertext: string, iv: string, preimage: string | null | undefined): string {
  if (!preimage) {
    return ciphertext;
  }

  // eslint-disable-next-line new-cap
  const CBC = new aesjs.ModeOfOperation.cbc(aesjs.utils.hex.toBytes(preimage), Base64.toByteArray(iv));
  let plaintext = CBC.decrypt(Base64.toByteArray(ciphertext));
  // remove padding
  const size = plaintext.length;
  const pad = plaintext[size - 1];
  plaintext = plaintext.slice(0, size - pad);
  return aesjs.utils.utf8.fromBytes(plaintext);
}
