/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  createMigrate,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import { errorMiddleware } from './middleware/error';
import { trackerMiddleware } from './middleware/tracker';

import { rootReducer } from '../reducers';
// Types
import type { RootState } from '../types/redux';

let reactotron: any;

if (__DEV__ && typeof expect === 'undefined') {
  reactotron = require('../../reactotron-config').default;
}

// Increment this version when you need to force a redux update to new reducer object
const REDUX_STATE_VERSION = 4;
const initialState = rootReducer(undefined, {
  type: '@@redux/INIT',
});

const stateMatch = (persistedState, currentState) => {
  const persistedStateKeys = Object.keys(persistedState);
  const currentStateKeys = Object.keys(currentState);
  if (persistedStateKeys.length !== currentStateKeys.length) return false;
  return persistedStateKeys.every((key) => currentStateKeys.includes(key));
};

const migrations = {
  0: (state) => {
    return { ...state };
  },
  [REDUX_STATE_VERSION]: (state) => {
    if (!stateMatch(state, initialState)) {
      return { ...initialState };
    }
    return { ...state };
  },
};

const persistConfig = {
  key: 'root',
  version: REDUX_STATE_VERSION,
  storage: AsyncStorage,
  whitelist: ['appSetting', 'account', 'wallet', 'theme', 'linkedAccounts', 'applovin', 'compliance'],
  blacklist: ['events', 'fingerprint', 'app'],
  migrate: createMigrate(migrations, {
    debug: true,
  }),
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const setupStore = (preloadedState?: RootState) => {
  // TODO: fix typing
  const config: any = {
    preloadedState,
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) => [
      ...getDefaultMiddleware({
        immutableCheck: __DEV__ ? false : true,
        serializableCheck: {
          // see https://stackoverflow.com/questions/70852386/a-non-serializable-value-was-detected-in-an-action-in-the-path-register-val
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
          // ToDo fix errors (do not pass functions/components to redux state, then we can stop ignore errors in that paths)
          ignoredPaths: [
            'inAppBottomSheet.component',
            'inAppBottomSheet.customTopHandler',
            'inAppBottomSheet.customClear',
          ],
          ignoredActionPaths: ['payload.data.component', 'payload.data.customTopHandler', 'payload.data.customClear'],
        },
      }),
      errorMiddleware,
      trackerMiddleware,
    ],
  };
  if (__DEV__ && reactotron && typeof expect === 'undefined')
    config.enhancers = (getDefaultEnhancers) => getDefaultEnhancers().concat(reactotron.createEnhancer!());
  return configureStore(config);
};
const store = setupStore();
const persistor = persistStore(store);
// eslint-disable-next-line no-undef
export type AppStore = ReturnType<typeof setupStore>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = AppStore['dispatch'];

export { store, persistor };
