import base64 from 'js-base64';
import dayjs from 'dayjs';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

export const checkExpireTimeJwt = (token: string) => {
  try {
    const data = JSON.parse(base64.atob(token.split('.')[1]));
    if (data.exp > dayjs().unix()) {
      newRelicLog({
        message: 'User flag as logged out but JWT is still valid',
        eventName: 'app_jwt_still_valid_warning',
      });
    }
  } catch (err) {
    newRelicLog({
      message: 'Failed to decode JWT',
      eventName: 'app_jwt_decode_error',
      level: NewRelicLogLevel.Error,
      error: err,
    });
  }
};
