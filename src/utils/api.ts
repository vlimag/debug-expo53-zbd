// Constants
import { authorizedRoutes } from '../constants/api';

// Types
import type { TransformErrStringParamType } from '../types/utils/api';

export const transformErrString = (err: TransformErrStringParamType) => {
  if (err && err.response && err.response.data) {
    return {
      ...err.response.data,
      message: err.response.data.errorString || err.response.data.message,
      code: err.response?.status,
      route: err.response?.config?.url,
      method: String(err.response?.config?.method || '').toUpperCase(),
    };
  }

  return err;
};

export const logoutUnauthorized = (error) =>
  (error.code === 401 || error.code === 439) && authorizedRoutes.includes(error.route);
