/* eslint-env jest */
import { parseQRCode } from '../../utils/parse-qr';
import {
  BOLT11_TYPE,
  ZEBEDEE_VOUCHER_TYPE,
  ZEBEDEE_GAMERTAG_TYPE,
  ZEBEDEE_QR_CODE_AUTH_TYPE,
  ZEBEDEE_QR_CODE_OAUTH2_TYPE,
} from '../../constants/invoices';

jest.mock('../../actions/mixpanel-specifics');
describe('test parsing all sorts of QR code values', () => {
  // the global fetch is used by the function, so we replace it here so the test runs on nodejs
  global.fetch = require('node-fetch');
  // big timeout because some tests perform http requests
  jest.setTimeout(15000);
  // this is such that the gamertag LNURLs will be checked against api.zebedee.io and not other envs
  require('../../config/env').BASE_URL = 'api.zebedee.io';
  const testCases = [
    ['blank string', '', null, null],
    [
      'normal lightning invoice without scheme',
      'LNBC10U1P3PJ257PP5YZTKWJCZ5FTL5LAXKAV23ZMZEKAW37ZK6KMV80PK4XAEV5QHTZ7QDPDWD3XGER9WD5KWM36YPRX7U3QD36KUCMGYP282ETNV3SHJCQZPGXQYZ5VQSP5USYC4LK9CHSFP53KVCNVQ456GANH60D89REYKDNGSMTJ6YW3NHVQ9QYYSSQJCEWM5CJWZ4A6RFJX77C490YCED6PEMK0UPKXHY89CMM7SCT66K8GNEANWYKZGDRWRFJE69H9U5U0W57RRCSYSAS7GADWMZXC8C6T0SPJAZUP6',
      BOLT11_TYPE,
      {
        invoice:
          'lnbc10u1p3pj257pp5yztkwjcz5ftl5laxkav23zmzekaw37zk6kmv80pk4xaev5qhtz7qdpdwd3xger9wd5kwm36yprx7u3qd36kucmgyp282etnv3shjcqzpgxqyz5vqsp5usyc4lk9chsfp53kvcnvq456ganh60d89reykdngsmtj6yw3nhvq9qyyssqjcewm5cjwz4a6rfjx77c490yced6pemk0upkxhy89cmm7sct66k8gneanwykzgdrwrfje69h9u5u0w57rrcsysas7gadwmzxc8c6t0spjazup6',
      },
    ],
    [
      'normal lightning invoice with scheme',
      'lightning:LNBC10U1P3PJ257PP5YZTKWJCZ5FTL5LAXKAV23ZMZEKAW37ZK6KMV80PK4XAEV5QHTZ7QDPDWD3XGER9WD5KWM36YPRX7U3QD36KUCMGYP282ETNV3SHJCQZPGXQYZ5VQSP5USYC4LK9CHSFP53KVCNVQ456GANH60D89REYKDNGSMTJ6YW3NHVQ9QYYSSQJCEWM5CJWZ4A6RFJX77C490YCED6PEMK0UPKXHY89CMM7SCT66K8GNEANWYKZGDRWRFJE69H9U5U0W57RRCSYSAS7GADWMZXC8C6T0SPJAZUP6',
      BOLT11_TYPE,
      {
        invoice:
          'lnbc10u1p3pj257pp5yztkwjcz5ftl5laxkav23zmzekaw37zk6kmv80pk4xaev5qhtz7qdpdwd3xger9wd5kwm36yprx7u3qd36kucmgyp282etnv3shjcqzpgxqyz5vqsp5usyc4lk9chsfp53kvcnvq456ganh60d89reykdngsmtj6yw3nhvq9qyyssqjcewm5cjwz4a6rfjx77c490yced6pemk0upkxhy89cmm7sct66k8gneanwykzgdrwrfje69h9u5u0w57rrcsysas7gadwmzxc8c6t0spjazup6',
      },
    ],
    [
      'bip21 with lightning invoice',
      'bitcoin:BC1QYLH3U67J673H6Y6ALV70M0PL2YZ53TZHVXGG7U?amount=0.00001&label=sbddesign%3A%20For%20lunch%20Tuesday&message=For%20lunch%20Tuesday&lightning=LNBC10U1P3PJ257PP5YZTKWJCZ5FTL5LAXKAV23ZMZEKAW37ZK6KMV80PK4XAEV5QHTZ7QDPDWD3XGER9WD5KWM36YPRX7U3QD36KUCMGYP282ETNV3SHJCQZPGXQYZ5VQSP5USYC4LK9CHSFP53KVCNVQ456GANH60D89REYKDNGSMTJ6YW3NHVQ9QYYSSQJCEWM5CJWZ4A6RFJX77C490YCED6PEMK0UPKXHY89CMM7SCT66K8GNEANWYKZGDRWRFJE69H9U5U0W57RRCSYSAS7GADWMZXC8C6T0SPJAZUP6',
      BOLT11_TYPE,
      {
        invoice:
          'lnbc10u1p3pj257pp5yztkwjcz5ftl5laxkav23zmzekaw37zk6kmv80pk4xaev5qhtz7qdpdwd3xger9wd5kwm36yprx7u3qd36kucmgyp282etnv3shjcqzpgxqyz5vqsp5usyc4lk9chsfp53kvcnvq456ganh60d89reykdngsmtj6yw3nhvq9qyyssqjcewm5cjwz4a6rfjx77c490yced6pemk0upkxhy89cmm7sct66k8gneanwykzgdrwrfje69h9u5u0w57rrcsysas7gadwmzxc8c6t0spjazup6',
      },
    ],
    ['bip21 without lightning invoice', 'bitcoin:BC1QYLH3U67J673H6Y6ALV70M0PL2YZ53TZHVXGG7U', null, null],
    [
      'bip21 with bolt12 offer',
      'bitcoin:BC1QYLH3U67J673H6Y6ALV70M0PL2YZ53TZHVXGG7U?amount=0.00001&label=sbddesign%3A%20For%20lunch%20Tuesday&message=For%20lunch%20Tuesday&lightning=LNO1PG257ENXV4EZQCNEYPE82UM50YNHXGRWDAJX283QFWDPL28QQMC78YMLVHMXCSYWDK5WRJNJ36JRYG488QWLRNZYJCZS',
      null,
      null,
    ],
    [
      'bip21 with lightning invoice without bitcoin: scheme',
      'bc1qylh3u67j673h6y6alv70m0pl2yz53tzhvxgg7u?amount=0.00001&label=sbddesign%3a%20for%20lunch%20tuesday&message=for%20lunch%20tuesday&lightning=lnbc10u1p3pj257pp5yztkwjcz5ftl5laxkav23zmzekaw37zk6kmv80pk4xaev5qhtz7qdpdwd3xger9wd5kwm36yprx7u3qd36kucmgyp282etnv3shjcqzpgxqyz5vqsp5usyc4lk9chsfp53kvcnvq456ganh60d89reykdngsmtj6yw3nhvq9qyyssqjcewm5cjwz4a6rfjx77c490yced6pemk0upkxhy89cmm7sct66k8gneanwykzgdrwrfje69h9u5u0w57rrcsysas7gadwmzxc8c6t0spjazup6',
      BOLT11_TYPE,
      {
        invoice:
          'lnbc10u1p3pj257pp5yztkwjcz5ftl5laxkav23zmzekaw37zk6kmv80pk4xaev5qhtz7qdpdwd3xger9wd5kwm36yprx7u3qd36kucmgyp282etnv3shjcqzpgxqyz5vqsp5usyc4lk9chsfp53kvcnvq456ganh60d89reykdngsmtj6yw3nhvq9qyyssqjcewm5cjwz4a6rfjx77c490yced6pemk0upkxhy89cmm7sct66k8gneanwykzgdrwrfje69h9u5u0w57rrcsysas7gadwmzxc8c6t0spjazup6',
      },
    ],
    [
      'bip21 with lightning invoice without bitcoin: scheme and in uppercase',
      'BC1QYLH3U67J673H6Y6ALV70M0PL2YZ53TZHVXGG7U?amount=0.00001&label=sbddesign%3A%20For%20lunch%20Tuesday&message=For%20lunch%20Tuesday&lightning=LNBC10U1P3PJ257PP5YZTKWJCZ5FTL5LAXKAV23ZMZEKAW37ZK6KMV80PK4XAEV5QHTZ7QDPDWD3XGER9WD5KWM36YPRX7U3QD36KUCMGYP282ETNV3SHJCQZPGXQYZ5VQSP5USYC4LK9CHSFP53KVCNVQ456GANH60D89REYKDNGSMTJ6YW3NHVQ9QYYSSQJCEWM5CJWZ4A6RFJX77C490YCED6PEMK0UPKXHY89CMM7SCT66K8GNEANWYKZGDRWRFJE69H9U5U0W57RRCSYSAS7GADWMZXC8C6T0SPJAZUP6',
      BOLT11_TYPE,
      {
        invoice:
          'lnbc10u1p3pj257pp5yztkwjcz5ftl5laxkav23zmzekaw37zk6kmv80pk4xaev5qhtz7qdpdwd3xger9wd5kwm36yprx7u3qd36kucmgyp282etnv3shjcqzpgxqyz5vqsp5usyc4lk9chsfp53kvcnvq456ganh60d89reykdngsmtj6yw3nhvq9qyyssqjcewm5cjwz4a6rfjx77c490yced6pemk0upkxhy89cmm7sct66k8gneanwykzgdrwrfje69h9u5u0w57rrcsysas7gadwmzxc8c6t0spjazup6',
      },
    ], // [
    //   'lnurl-pay without scheme',
    //   'lnurl1dp68gurn8ghj7ctsdyh85etzv4jx2efwd9hj7a3s9aex2ut4v4ehgttnw3shg6tr943ksctjvajhxtenxyexyefhvd3z6d3hvcmz6dpjv33j6wt9vs6j6dfcxsunqenrxsmrxd3sddcw43',
    //   LNURL_PAY_TYPE,
    //   {
    //     tag: 'payRequest',
    //     commentAllowed: 500,
    //   },
    // ],
    // [
    //   'bip21 with lnurl',
    //   'bitcoin:BC1QYLH3U67J673H6Y6ALV70M0PL2YZ53TZHVXGG7U?lightning=LNURL1DP68GURN8GHJ7CTSDYH85ETZV4JX2EFWD9HJ7A3S9AEX2UT4V4EHGTTNW3SHG6TR943KSCTJVAJHXTENXYEXYEFHVD3Z6D3HVCMZ6DPJV33J6WT9VS6J6DFCXSUNQENRXSMRXD3SDDCW43',
    //   LNURL_PAY_TYPE,
    //   {
    //     tag: 'payRequest',
    //     commentAllowed: 500,
    //   },
    // ],
    // [
    //   'lnurl-pay with scheme',
    //   'lightning:LNURL1DP68GURN8GHJ7CTSDYH85ETZV4JX2EFWD9HJ7A3S9AEX2UT4V4EHGTTNW3SHG6TR943KSCTJVAJHXTENXYEXYEFHVD3Z6D3HVCMZ6DPJV33J6WT9VS6J6DFCXSUNQENRXSMRXD3SDDCW43',
    //   LNURL_PAY_TYPE,
    //   {
    //     tag: 'payRequest',
    //     commentAllowed: 500,
    //   },
    // ],
    // [
    //   'lnurl-pay using lud-17',
    //   'lnurlp://api.zebedee.io/v0/request-static-charges/312be7cb-67f6-42dc-9ed5-58490fc46360',
    //   LNURL_PAY_TYPE,
    //   {
    //     tag: 'payRequest',
    //     commentAllowed: 500,
    //   },
    // ],
    // [
    //   'lnurl-withdraw',
    //   'LNURL1DP68GURN8GHJ7MRWW4EXCTNXD9SHG6NPVCHXXMMD9AKXUATJDSKHW6T5DPJ8YCTH8AEK2UMND9HKU0F3V5URZEFK8P3NGWTZVCEXVVE4VCERSEFCV56K2DFJ893NZCTRVVCRJCMXXSMRZVTYVGERQEPH8QMKGDNXVYCRYE3SXGEKGVPSVY6NW97H62G',
    //   LNURL_WITHDRAW_TYPE,
    //   { tag: 'withdrawRequest' },
    // ],
    // [
    //   'lnurl-fastwithdraw',
    //   'lnurl1dp68gurn8ghj77pwvdhk6tmhd96xserjv9mn7arpvu7hw6t5dpj8ycth2fjhzat9wd6zvmtfdetkjargv3exzampvfkx20f3xqcrqvpxd4shs4mfw35xgunpwaskymr9856nqvpsxqxn52rx',
    //   LNURL_WITHDRAW_TYPE,
    //   { tag: 'withdrawRequest', minWithdrawable: 10000, maxWithdrawable: 50000 },
    // ],
    // [
    //   'lnurl-fastwithdraw with default description',
    //   'lnurl1dp68gurn8ghj77pwvdhk6tmhd96xserjv9mn7arpvu7hw6t5dpj8ycth2fjhzat9wd6zvmtfdetkjargv3exzampvfkx20f3xqcrqvpxd4shs4mfw35xgunpwaskymr9856nqvpsxqnxgetxv96kcazyv4ekxunfwp6xjmmw846xz6m99d6xs6tnv700nf',
    //   LNURL_WITHDRAW_TYPE,
    //   { tag: 'withdrawRequest', minWithdrawable: 10000, defaultDescription: 'take this' },
    // ],
    // [
    //   'lnurl-fastwithdraw using lud-17',
    //   'lnurlw://x.com/withdraw?tag=withdrawRequest&minWithdrawable=10000&maxWithdrawable=50000',
    //   LNURL_WITHDRAW_TYPE,
    //   { tag: 'withdrawRequest', minWithdrawable: 10000 },
    // ],
    [
      'invalid lnurl bech32',
      'LNURL1DP68GURN8GHJ7MRWW4EXCTNXD9SHG6NPVCHXXMMD9AKXUATJDSKHW6T5DPJ8YCTH8AEK2UMND9HKU0F3V5URZEFK8P3NGWTZVCEXVVE4VCERSEFCV56K2DFJ893NZCTRVVCRJCMXXSMRZVTYVGERQEPH8QMKGDNXVYCRYE3SXGEKGVPSVY6NW97H62g',
      null,
      null,
    ],
    [
      'lnurl that returns an invalid response',
      'lnurl1dp68gurn8ghj7etcv9khqmr99e3k7mf0wa5hg6rywfshwtmvdahxwtmsv96xstmzw46z7argd9ej7mt9v9h8xtmwda6xs6twvuhkjap0d9ej76n4wd6z7ar09akkz6m99a6xsef0v4hxxmmyv4jz7mrww4exctmnd35kw6r5d3uj7cnfvank2usrdks8u',
      null,
      null,
    ],
    [
      "just an http URL (that happens to be an lnurl, but shouldn't be interpreted as such)",
      'https://api.zebedee.io/v0/request-static-charges/312be7cb-67f6-42dc-9ed5-58490fc46360',
      null,
      null,
    ],
    [
      'zebedee voucher',
      'zebedee:voucher:abcdef',
      ZEBEDEE_VOUCHER_TYPE,
      {
        voucher: 'abcdef',
      },
    ],
    ['invalid thing under zebedee: scheme', 'zebedee:notarealsubscheme:abcdef', null, null],
    [
      'zebedee gamertag URL',
      'https://zbd.gg/pauchou',
      ZEBEDEE_GAMERTAG_TYPE,
      {
        username: 'pauchou',
      },
    ], // [
    //   'zebedee gamertag lnurl',
    //   'lightning:lnurl1dp68gurn8ghj7ctsdyh85etzv4jx2efwd9hj7a3s9aex2ut4v4ehgttnw3shg6tr943ksctjvajhxtmpxqmnydpsvyuj6d33vesj6drxvs6j6ctzvyuj6den8qcxxvekvf3ngd3jd0f48z',
    //   ZEBEDEE_GAMERTAG_TYPE,
    //   { username: 'pauchou' },
    // ],
    // [
    //   'internal apps QR Auth',
    //   'https://zebedee.io/qrauth/abcdefghijklmnop',
    //   ZEBEDEE_QR_CODE_AUTH_TYPE,
    //   { hash: 'abcdefghijklmnop' },
    // ],
    // [
    //   'internal apps QR Auth with z-client',
    //   'https://zebedee.io/qrauth/abcdefghijklmnop?QRCodeZClient=streamer-app',
    //   ZEBEDEE_QR_CODE_AUTH_TYPE,
    //   { hash: 'abcdefghijklmnop', QRCodeZClient: 'streamer-app' },
    // ],
    [
      'internal apps QR Auth with ending slash',
      'https://zebedee.io/qrauth/abcdefghijklmnop/',
      ZEBEDEE_QR_CODE_AUTH_TYPE,
      {
        hash: 'abcdefghijklmnop',
      },
    ],
    [
      'OAuth2 QR code',
      'https://zebedee.io/qrauth/abcdefghi?oauth2Code=true&shouldRedirect=true&somethingelse=abc',
      ZEBEDEE_QR_CODE_OAUTH2_TYPE,
      {
        hash: 'abcdefghi',
        shouldRedirect: 'true',
        somethingelse: 'abc',
      },
    ],
  ];
  const testCasesWithExtraSpaces = testCases.map(([desc, raw, expectedType, expectedData]) => [
    `${desc} with extra spaces`,
    ` \r\n${raw}\n \r`,
    expectedType,
    expectedData,
  ]);
  [...testCases, ...testCasesWithExtraSpaces].forEach(([desc, raw, expectedType, expectedData]) => {
    test(desc as string, async () => {
      const result = await parseQRCode(raw as string);

      if (expectedType === null) {
        expect(result).toEqual(null);
      } else {
        expect(result).toHaveProperty('type', expectedType);
        // eslint-disable-next-line
        Object.entries(expectedData).forEach(([k, v]) => {
          expect(result.data).toHaveProperty(k, v);
        });
      }
    }, 30000); // Increase timeout to 30 seconds
  });
});
