import { useEffect, useRef } from 'react';

/**
 * use this to keep track of the value of X in the last render
 * @param value can be anything, string, object, number, etc
 */
export const usePrevious = (value: unknown) => {
  const ref = useRef<unknown>();
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
};
