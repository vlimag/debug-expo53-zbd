import { AxiosResponse } from 'axios';

// Services
import { postQRAuthActions } from '../services/api';
import { postQROAuth2Actions } from '../services/oauth2-api';

// Utils
import { navigate, goBack, pop } from '../router/navigation-service';
import { toastError, toastInfo } from '../utils/toast';
import { zebe } from '../utils/zebe';

// Constants
import { QR_AUTH_ACTION_REQUEST, QR_AUTH_ACTION_SUCCESS, QR_AUTH_ACTION_ERROR } from '../constants/actions';
import { QR_AUTH_SUCCESS_ROUTE, QR_OAUTH2_SUCCESS_ROUTE, BOTS_BTN_AUTH_SUCCESS_ROUTE } from '../constants/routes';

// Types
import {
  MW_QR_AUTH_ACCEPT,
  MW_QR_AUTH_REJECT,
  MW_QR_AUTH_SCANNED,
  QR_CODE_OAUTH_ACCEPT,
  QR_CODE_OAUTH_REJECT,
  QR_CODE_OAUTH_SCANNED,
} from '../constants/qr-auth';
import type { ThunkAction } from '../types/redux';
import type { QRCodeAuthType } from '../types/account/qr-auth';
import { StandardResponse } from '../types/services/responses';

const qrAuthActionRequest = (qrCodeAuthType: QRCodeAuthType) => ({
  type: QR_AUTH_ACTION_REQUEST,
  payload: {
    qrCodeAuthType,
  },
});

const qrAuthActionSuccess = (result: AxiosResponse<StandardResponse<{ action: string; status: string }>>) => ({
  type: QR_AUTH_ACTION_SUCCESS,
  payload: {
    result,
  },
});

const qrAuthActionError = (error) => ({
  type: QR_AUTH_ACTION_ERROR,
  payload: error,
});

export const qrAuthAction =
  ({ type, hash, QRCodeZClient, shouldRedirect, isBotBtn, oauth2Code, scope }: QRCodeAuthType): ThunkAction =>
  async (dispatch) => {
    dispatch(
      qrAuthActionRequest({
        type,
        hash,
        QRCodeZClient,
        oauth2Code,
      })
    );
    const qrRoute = oauth2Code ? postQROAuth2Actions : postQRAuthActions;
    const [error, result] = await zebe(
      qrRoute({
        type,
        hash,
        QRCodeZClient,
        oauth2Code,
        scope,
      })
    );

    if (error) {
      dispatch(qrAuthActionError(error));
      toastError('Unable to login at this time. Please rescan the QR code.', {
        route: error.route,
        method: error.method,
        code: error.code,
        message: error.message,
      });
      if (type === QR_CODE_OAUTH_ACCEPT || type === QR_CODE_OAUTH_REJECT) goBack();
    }

    // If there are result and it isn't a false flag
    if (result) {
      dispatch(qrAuthActionSuccess(result));

      if (type === MW_QR_AUTH_SCANNED) {
        const browserData = result.data.data;
        return browserData;
      }

      if (type === QR_CODE_OAUTH_SCANNED) return result.data.data;

      if (type === MW_QR_AUTH_ACCEPT) {
        if (isBotBtn) {
          return navigate(BOTS_BTN_AUTH_SUCCESS_ROUTE, {
            bot: QRCodeZClient,
          });
        }

        return navigate(QR_AUTH_SUCCESS_ROUTE);
      }

      if (type === QR_CODE_OAUTH_ACCEPT) {
        if (shouldRedirect) {
          return { ...result.data?.data };
        }

        return navigate(QR_OAUTH2_SUCCESS_ROUTE, { ...result.data?.data });
      }

      if (type === MW_QR_AUTH_REJECT) {
        toastInfo('Declined login on ZBD companion app.');
        pop(2);
      }

      if (type === QR_CODE_OAUTH_REJECT) {
        setTimeout(() => {
          toastInfo('Declined login with ZBD.');
          goBack();
        }, 800);
      }
    }

    dispatch(qrAuthActionError(null));
  };
