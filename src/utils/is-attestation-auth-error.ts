// Constants
import {
  FORBIDDEN,
  NOR_VISITOR_ID_NOR_ACTIVITY,
  UNABLE_TO_RETRIEVE_VISITOR,
  ACCOUNT_SUSPENDED,
  CACHE_ERROR,
  NO_VISITOR_ID,
  USER_DISABLED,
  USER_INACTIVE_CONTACT_SUPPORT,
  USER_DISABLED_2,
} from '../constants/auth';
import { ACCOUNT_SUSPENDED_ROUTE, FORBIDDEN_ACCESS_ROUTE } from '../constants/routes';

// Services
import { navigate } from '../router/navigation-service';

// Types
import { ErrorType } from '../types/error';

export const isAttestationAuthError = (error?: ErrorType) => {
  const message = error?.message;
  let attestationErrorRoute = ACCOUNT_SUSPENDED_ROUTE;
  let attestationError = false;

  if (
    message &&
    (message.includes(USER_INACTIVE_CONTACT_SUPPORT) ||
      message.includes(USER_DISABLED) ||
      message.includes(CACHE_ERROR) ||
      message.includes(FORBIDDEN) ||
      message.includes(NOR_VISITOR_ID_NOR_ACTIVITY) ||
      message.includes(UNABLE_TO_RETRIEVE_VISITOR) ||
      message.includes(ACCOUNT_SUSPENDED) ||
      message.includes(USER_DISABLED_2))
  ) {
    navigate(attestationErrorRoute);
    attestationError = true;
  } else if (message && message.includes(NO_VISITOR_ID)) {
    attestationErrorRoute = FORBIDDEN_ACCESS_ROUTE;
    attestationError = true;
    navigate(attestationErrorRoute);
  }
  return { attestationError, attestationErrorRoute };
};
