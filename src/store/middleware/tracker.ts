/**
 * A redux action tracker
 *
 * It enables you to listen for certain action types
 */
export const trackingMap = {};

/**
 * Subscribe to an action type in store
 * @param {string} action
 * @param {Function} listener
 */
export const subscribe = (action, listener) => {
  trackingMap[action] = trackingMap[action] ?? [];
  trackingMap[action].push(listener);
};

/**
 * Unsubscribe to an action type in store
 * @param {string} action
 * @param {Function} listener
 */
export const unsubscribe = (action, listener) => {
  if (!trackingMap[action]) return;
  trackingMap[action] = trackingMap[action].filter((item) => item !== listener);

  if (trackingMap[action].length === 0) {
    delete trackingMap[action];
  }
};

export const trackerMiddleware = (store) => (next) => (action) => {
  if (typeof action === 'object' && action.type) {
    if (trackingMap[action.type]) {
      trackingMap[action.type].forEach((tracker) => {
        try {
          tracker(action, store);
        } catch (error) {
          console.error('An error was made while tracking: ', {
            error,
          });
        }
      });
    }
  }

  return next(action);
};
