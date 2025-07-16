import { encode as base64Encode, encodeURI as base64urlEncode } from 'js-base64';

export const equalStringifiedObject = (obj1: Record<string, any>, obj2: Record<string, any>) =>
  JSON.stringify(obj1) === JSON.stringify(obj2);

export const objectToBase64 = (object: Record<string, any>, url: boolean = false) => {
  const encode = url ? base64urlEncode : base64Encode;
  try {
    const jsonString = JSON.stringify(object);
    const base64String = encode(jsonString);
    return base64String;
  } catch (err) {
    console.error('error on attempt to convert object to base64 string', err);
    throw new Error('error on attempt to convert object to base64 string');
  }
};

export const filterByKeyValue = (array: Array<any>, key: string, value: string | boolean | undefined | number) => {
  return array.filter((o: any) => (typeof o[key] === 'string' ? o[key].includes(value as string) : o[key] === value));
};
