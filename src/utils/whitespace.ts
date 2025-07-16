export const wordHasWhiteSpace = (word: string): boolean => {
  return /\s/.test(word.trim());
};
