import { useEffect } from 'react';

export const useAutoKeyboardFocus = (ref) => {
  // Wait a second before opening keyboard to avoid keyboard colour flicker
  useEffect(() => {
    const timer = setTimeout(() => {
      ref?.current?.focus();
    }, 800);
    return () => clearTimeout(timer);
  }, []);
};
