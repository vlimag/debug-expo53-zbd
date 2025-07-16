import * as Tracker from '../../store/middleware/tracker';
import { authAnalytics } from './modules/auth';
import { pageviewAnalytics } from './modules/pageview';
import { actionsAnalytics } from './modules/actions';
const eventsAnalytics = [authAnalytics, pageviewAnalytics, actionsAnalytics];

export const initEventsTracking = () => {
  // This logs should show up only once.
  // If showed more than once it might impact our campaigns etc as those
  // have events as base to be set.
  __DEV__ && console.log('[ONE TIME LOG] - Initializing events tracking...');
  eventsAnalytics.forEach((mapping) =>
    Object.keys(mapping).forEach((actionType) => {
      const tracker = mapping[actionType];
      Tracker.subscribe(actionType, tracker);
    })
  );
};
