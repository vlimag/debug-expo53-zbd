export function debounce<T extends (...args: any[]) => any>(func: T, wait: number, immediate?: boolean) {
  let timeout: ReturnType<typeof setTimeout> | null;
  let args: Parameters<T> | undefined;
  let context: any;
  let timestamp: number;
  let result: ReturnType<T> | undefined;

  function later() {
    const last = Date.now() - timestamp;

    if (last < wait && last >= 0) {
      timeout = setTimeout(later, wait - last);
    } else {
      timeout = null;

      if (!immediate && args) {
        result = func.apply(context, args);
        context = args = undefined;
      }
    }
  }

  const debounced = function (this: any, ...newArgs: Parameters<T>) {
    context = this;
    args = newArgs;
    timestamp = Date.now();
    const callNow = immediate && !timeout;
    if (!timeout) timeout = setTimeout(later, wait);

    if (callNow) {
      result = func.apply(context, args);
      context = args = undefined;
    }

    return result;
  };

  debounced.clear = function () {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  debounced.flush = function () {
    if (timeout) {
      result = func.apply(context, args);
      context = args = undefined;
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced;
}
