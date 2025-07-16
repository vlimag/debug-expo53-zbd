import { IMAGE_URL } from '../constants/regex';

export const capitalize = (str: string): string | undefined => {
  if (!str) return;
  return (str ? str : '').charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const capitalizeAllWords = (str: string | undefined): string | undefined => {
  if (!str) return;
  return str
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const truncate = (str, max = 20): string | undefined => {
  if (!str) return;

  if (str.length > max) {
    return `${str.slice(0, max)}...`;
  }

  return str;
};

export const truncateByWord = (str, max = 10): string | undefined => {
  if (!str) return;
  const array = str.trim().split(' ');
  const ellipsis = array.length > max ? '...' : '';
  return [...array.slice(0, max), ellipsis].join(' ');
};

export const indexesOf = (string: string, regex) => {
  let match;
  const indexes = {};
  const appliedRegex = new RegExp(regex);

  while ((match = appliedRegex.exec(string))) {
    if (!indexes[match[0]]) indexes[match[0]] = [];
    indexes[match[0]].push(match.index);
  }

  return indexes;
};

export const insertString = (mainString, insString, pos) => {
  let auxPos = pos;
  let auxString = insString;

  if (typeof pos === 'undefined') {
    auxPos = 0;
  }

  if (typeof auxString === 'undefined') {
    auxString = '';
  }

  return mainString.slice(0, auxPos) + auxString + mainString.slice(auxPos);
};

export const extractImageUrls = (str: string) => {
  const matches = str.match(IMAGE_URL);

  if (!matches) {
    return [];
  }

  return matches;
};

export const turnDashIntoCamer = (text: string) => text.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

export const getDomainFromUrl = (url) => {
  let hostname;

  if (url.indexOf('://') > -1) {
    hostname = url.split('/')[2];
  } else {
    hostname = url.split('/')[0];
  }

  // find & remove "?"
  hostname = hostname.split('?')[0];
  return hostname;
};

export const startsWithHttpOrHttps = (value: string) => {
  const regex = /^(http:\/\/|https:\/\/)/;
  return typeof value === 'string' && regex.test(value);
};
export const safeJsonParse = <T, Y = any>(str: string, fallback?: Y): T | Y | null => {
  try {
    return JSON.parse(str);
  } catch (e) {
    console.error('Error parsing JSON:', e);
    return fallback;
  }
};

export const safeObjectStringify = (obj, fallback = {}) => {
  try {
    if (obj instanceof Error) {
      const errorObj = {
        message: obj.message,
        stack: truncate(obj.stack, 200),
      };
      return JSON.stringify(errorObj);
    }
    return JSON.stringify(obj);
  } catch (e) {
    console.error('Error stringifying Object:', e);
    return JSON.stringify(fallback);
  }
};

export const addPlural = (word: string, number: number) => (number === 1 ? word : `${word}s`);

export const removeCharsAtPositions = ({ string, positions = [2, 5, 8] }: { string: string; positions?: number[] }) => {
  const chars = string.split('');
  const sortedPositions = [...positions].sort((a, b) => b - a);

  sortedPositions.forEach((pos) => {
    const index = pos - 1;
    if (index >= 0 && index < chars.length) {
      chars.splice(index, 1);
    }
  });

  return chars.join('');
};
