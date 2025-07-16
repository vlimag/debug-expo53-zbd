// @ts-ignore
import { DEBUG_ZBD_API_REQUESTS } from '@env';

// Utils
import { transformErrString } from '../utils/api';

// Services
import { BaseGetType, BasePostType } from '../types/services/base';
import { getAppWokeUpFromPn } from '../utils/push-notifications';

// LOGS IN DEV KEPT FOR DEBUGGING PURPOSES

const shouldBlockRequest = async () => await getAppWokeUpFromPn();

export const baseGet = async <T>({ api, url }: BaseGetType) => {
  __DEV__ && DEBUG_ZBD_API_REQUESTS && console.log('API_REQUEST (GET):', url);
  if (await shouldBlockRequest()) {
    console.log('GET Request Blocked due PN');
    return;
  }
  return api.get<T>(url).catch((err) => {
    throw transformErrString(err);
  });
};

export const basePost = async <T>({ api, url, data }: BasePostType) => {
  __DEV__ && DEBUG_ZBD_API_REQUESTS && console.log('API_REQUEST (POST):', url);
  if (await shouldBlockRequest()) {
    console.log('POST Request Blocked due PN');
    return;
  }
  return api.post<T>(url, data).catch(async (err) => {
    throw transformErrString(err);
  });
};

export const basePut = async <T>({ api, url, data }: BasePostType) => {
  if (await shouldBlockRequest()) {
    console.log('PUT Request Blocked due PN');
    return;
  }
  return api.put<T>(url, data).catch((err) => {
    __DEV__ && DEBUG_ZBD_API_REQUESTS && console.log('API_REQUEST (PUT):', url);
    throw transformErrString(err);
  });
};

export const basePatch = async <T>({ api, url, data }: BasePostType) => {
  __DEV__ && DEBUG_ZBD_API_REQUESTS && console.log('API_REQUEST (PATCH):', url);
  if (await shouldBlockRequest()) {
    console.log('PATCH Request Blocked due PN');
    return;
  }
  return api.patch<T>(url, data).catch((err) => {
    throw transformErrString(err);
  });
};

export const baseDelete = async <T>({ api, url, data }: BasePostType) => {
  __DEV__ && DEBUG_ZBD_API_REQUESTS && console.log('API_REQUEST (DELETE):', url);
  if (await shouldBlockRequest()) {
    console.log('DELETE Request Blocked due PN');
    return;
  }
  return api
    .delete<T>(url, {
      data,
    })
    .catch((err) => {
      throw transformErrString(err);
    });
};
