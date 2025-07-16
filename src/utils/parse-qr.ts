/* eslint-disable no-param-reassign */
import { Buffer } from 'buffer';
import bech32 from 'bech32';
import parseURL from 'url-parse';
import queryString from 'query-string';
import { alert } from './alert';
import { BASE_URL } from '../config/env';
import {
  LNURL_HRP,
  BOLT11_HRP,
  BOLT11_TYPE,
  LNURLP_SCHEME,
  LNURLW_SCHEME,
  LNURLL_SCHEME,
  BITCOIN_SCHEME,
  LNURL_PAY_TYPE,
  NOSTR_PUBKEY_TYPE,
  LIGHTNING_SCHEME,
  LNURL_ERROR_TYPE,
  LNURL_WITHDRAW_TYPE,
  LNURL_LINK_TYPE,
  ZEBEDEE_VOUCHER_TYPE,
  ZEBEDEE_GAMERTAG_TYPE,
  LIGHTNING_COLON_SCHEME,
  ZEBEDEE_QR_CODE_AUTH_TYPE,
  ZEBEDEE_QR_CODE_OAUTH2_TYPE,
  LN_ADDRESS_TYPE,
  LNURL_COLON_SCHEME,
  ZBD_COLON_SCHEME,
  ZEBEDEE_COLON_SCHEME,
  BOLT11_SIGNET_HRP,
} from '../constants/invoices';
import { GAMERTAG_SUFFIX } from '../constants/user';
import { QR_CODE_AUTH_URL } from '../constants/qr-auth';
import { EMAIL_REGEX } from '../constants/regex';

export async function parseQRCode(text: string, errCallback?: (...args: Array<any>) => any) {
  text = text.trim();
  if (typeof text !== 'string' || text === '') {
    alert({
      title: 'Invalid QR Code',
      description: 'This does not look like a valid QR code. Please try again.',
      options: {
        cancelable: false,
      },
      actions: [
        {
          text: 'Ok',
          onPress: () => {
            errCallback && errCallback();
          },
        },
      ],
    });
    return null;
  }

  const { protocol, pathname, query } = parseURL(text);
  const qs = queryString.parse(query);

  // Check if this is a ZEBEDEE voucher QR code
  // this follows this pattern:
  // zebedee:voucher:1BA4NAH2
  //
  // This is extensive to then create additional layers
  // on top of `zebedee:ENTITY:VALUE`
  //
  if (protocol === 'zebedee:') {
    // Inside `zebedee:` top level QR code
    if (text.startsWith('zebedee:voucher:')) {
      // Inside `zebedee:voucher:`
      const voucherCodeSplit = text.split('zebedee:voucher:');
      const voucher = voucherCodeSplit && voucherCodeSplit.length && voucherCodeSplit[1];
      return {
        type: ZEBEDEE_VOUCHER_TYPE,
        data: {
          voucher,
        },
      };
    }
  }

  // Check if this is a ZEBEDEE gamertag QR code
  if (text.startsWith('https://zbd.gg/')) {
    const splitUrl = text.split('https://zbd.gg/');
    const username = splitUrl && splitUrl.length && splitUrl[1];
    return {
      type: ZEBEDEE_GAMERTAG_TYPE,
      data: {
        username,
      },
    };
  }

  // Handle QR Code Auth ZEBEDEE Apps
  // e.g. https://zebedee.io/qrauth/hashsomething....
  if (text.startsWith(QR_CODE_AUTH_URL)) {
    const data = { ...qs, hash: pathname.split('/')[2] };
    return {
      type: qs.oauth2Code ? ZEBEDEE_QR_CODE_OAUTH2_TYPE : ZEBEDEE_QR_CODE_AUTH_TYPE,
      data,
    };
  }

  // extract invoice or lnurl from BIP21
  // e.g. bitcoin:bc1...?lightning=lnbc1...
  if (
    protocol === BITCOIN_SCHEME ||
    text.startsWith('1') ||
    text.startsWith('3') ||
    text.startsWith('bc1') ||
    text.startsWith('BC1')
  ) {
    if (qs[LIGHTNING_SCHEME]) {
      text = qs[LIGHTNING_SCHEME] as string;
    } else {
      // if we didn't find a `?lightning=` query string param but this is still a bitcoin address
      // we must show a NOT SUPPORTED message
      alert({
        title: 'Onchain Bitcoin',
        description:
          'This looks like an onchain Bitcoin QR code, ZEBEDEE does not handle this type of QR yet. Try using a Lightning Network QR.',
        options: {
          cancelable: false,
        },
        actions: [
          {
            text: 'Ok',
            onPress: () => {
              errCallback && errCallback();
            },
          },
        ],
      });
      return null;
    }
  }

  // handle nostr
  if (text.startsWith('npub1') || text.startsWith('nprofile1')) {
    return {
      type: NOSTR_PUBKEY_TYPE,
      data: {
        pubkey: text,
      },
    };
  }

  // extract lnurl from LUD-01 fallback
  // e.g. https://website.com/something?lightning=lnurl...
  if ((protocol === 'https:' || protocol === 'http:') && qs[LIGHTNING_SCHEME]) {
    text = qs[LIGHTNING_SCHEME] as string;
  }

  // remove lightning prefix
  if (protocol === LIGHTNING_COLON_SCHEME) {
    text = text.slice(LIGHTNING_COLON_SCHEME.length);
  }

  // remove lnurl prefix
  if (protocol === LNURL_COLON_SCHEME) {
    text = text.slice(LNURL_COLON_SCHEME.length);
  }

  // remove zbd prefix
  if (protocol === ZBD_COLON_SCHEME) {
    text = text.slice(ZBD_COLON_SCHEME.length);
  }

  // remove zebedee prefix
  if (protocol === ZEBEDEE_COLON_SCHEME) {
    text = text.slice(ZEBEDEE_COLON_SCHEME.length);
  }

  if (EMAIL_REGEX.test(text)) {
    return {
      type: LN_ADDRESS_TYPE,
      data: {
        lnAddress: text,
      },
    };
  }

  // handle lnurl
  // it will be considered LNURL if it starts with lnurl1 or lnurlp:// or lnurlw:// or lnurll://
  if ([LNURLP_SCHEME, LNURLW_SCHEME, LNURLL_SCHEME].includes(protocol) || text.toLowerCase().startsWith(LNURL_HRP)) {
    let lnurl;

    if (text.toLowerCase().startsWith(LNURL_HRP)) {
      // Decoding bech32 LNURL
      try {
        const decodedLNURL = bech32.decode(text, 1500);
        lnurl = Buffer.from(bech32.fromWords(decodedLNURL.words)).toString();
      } catch (err) {
        // bech32 decoding failed
        alert({
          title: 'Invalid LNURL QR Code',
          description: 'The scanned QR code contains an LNURL bech32 string that is invalid.',
          options: {
            cancelable: false,
          },
          actions: [
            {
              text: 'Ok',
              onPress: () => {
                errCallback && errCallback();
              },
            },
          ],
        });
        return null;
      }
    } else {
      // decoding LUD-17 urls
      lnurl = text
        .replace(LNURLP_SCHEME, 'https://')
        .replace(LNURLW_SCHEME, 'https://')
        .replace(LNURLL_SCHEME, 'https://');
    }

    // FastLNURL Withdrawal will have all properties as query parameters
    // If you find `tag` as a parameter, it means it's a FastLNURL Withdraw
    if (lnurl.includes(`tag=${LNURL_WITHDRAW_TYPE}`)) {
      // Get only the query parameters
      const params: any = queryString.parse(lnurl.split('?')[1]);
      // Confirm that this is a Withdrawal Request LNURL
      if (params.tag === LNURL_WITHDRAW_TYPE && params.minWithdrawable && params.maxWithdrawable)
        params.minWithdrawable = parseInt(params.minWithdrawable as string, 10);
      return {
        type: LNURL_WITHDRAW_TYPE,
        data: {
          ...params,
          maxWithdrawable: parseInt(params.maxWithdrawable as string, 10),
        },
      };
    }

    // handle normal LNURLs
    try {
      const response = await (await fetch(lnurl)).json();

      if (response.status === LNURL_ERROR_TYPE) {
        throw new Error(response.reason || 'The server has sent us a generic error.');
      }

      // https://github.com/lnurl/luds
      // currently we only support LNURL Withdraw and LNURL Pay
      switch (response.tag) {
        case LNURL_PAY_TYPE:
          response.decodedMetadata = JSON.parse(response.metadata);

          // check if it's a zebedee gamertag LNURL
          if (lnurl.startsWith(`https://${BASE_URL}/v0/request-static-charges`)) {
            const identifier = response.decodedMetadata.find(
              (entry) => entry.length >= 2 && entry[0] === 'text/identifier' && entry[1].endsWith(GAMERTAG_SUFFIX)
            );

            if (identifier) {
              const username = identifier[1].split('@')[0];
              return {
                type: ZEBEDEE_GAMERTAG_TYPE,
                data: {
                  username,
                },
              };
            }
          }

          return {
            type: LNURL_PAY_TYPE,
            data: response,
          };

        case LNURL_WITHDRAW_TYPE:
          return {
            type: LNURL_WITHDRAW_TYPE,
            data: response,
          };

        case LNURL_LINK_TYPE:
          return {
            type: LNURL_LINK_TYPE,
            data: response,
          };

        default:
          throw new Error('LNURL QR codes of this type are not supported at this time.');
      }
    } catch (err) {
      alert({
        title: 'No useful data found',
        description:
          err.message || 'We do not support that kind of service or the server has sent us an invalid response.',
        options: {
          cancelable: false,
        },
        actions: [
          {
            text: 'Ok',
            onPress: () => {
              errCallback && errCallback();
            },
          },
        ],
      });
      return null;
    }
  }

  // handle bolt11 invoice
  if (text.toLowerCase().startsWith(BOLT11_HRP) || text.toLowerCase().startsWith(BOLT11_SIGNET_HRP)) {
    return {
      type: BOLT11_TYPE,
      data: {
        invoice: text.toLowerCase(),
      },
    };
  }

  // fail because we didn't find any actionable data
  alert({
    title: 'No useful data found',
    description: "The scanned QR code didn't contain any information we could understand.",
    options: {
      cancelable: false,
    },
    actions: [
      {
        text: 'Ok',
        onPress: () => {
          errCallback && errCallback();
        },
      },
    ],
  });
  return null;
}
