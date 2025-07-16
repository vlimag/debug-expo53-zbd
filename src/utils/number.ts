import { DOT } from '../constants/keyboard';

export const numberWithCommas = (num: string | undefined) => {
  const parts = num?.split(DOT);
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join(DOT);
};

export const getRandomInt = (max: number) => {
  return Math.floor(Math.random() * max);
};

export const numberToWords = (num: number) => {
  const words = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];

  if (num < 0 || num >= words.length) {
    return 'Number out of range';
  }

  return words[num];
};
