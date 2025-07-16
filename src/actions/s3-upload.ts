/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Services and Utils
import { toastSuccess, toastError } from '../utils/toast';
import { getSignedUrl } from '../services/api';

// Redux
import { setLocalZBDPfp } from './user';
import { patchUser } from './patch-user';

// Utils
import { objectToBase64 } from '../utils/objects';

// Contants
import { CONFIG_ENV } from '../config/env';
import { S3_IMAGE_UPLOAD_ERROR, S3_IMAGE_UPLOAD_SUCCESS, S3_IMAGE_UPLOAD_REQUEST } from '../constants/actions';

// Types
import type { ErrorType } from '../types/error';
import type { ImageUploadSuccessDataType } from '../types/s3-upload';
import type { Action, Dispatch, ThunkAction } from '../types/redux';

const uploadImageError = (error: ErrorType): Action => ({
  type: S3_IMAGE_UPLOAD_ERROR,
  payload: {
    error,
  },
});

const uploadImageRequest = (): Action => ({
  type: S3_IMAGE_UPLOAD_REQUEST,
  payload: {},
});

const uploadImageSuccess = (data: ImageUploadSuccessDataType): Action => ({
  type: S3_IMAGE_UPLOAD_SUCCESS,
  payload: data,
});

export const uploadImage: (file: { name: string; type: string; noToast?: boolean; uri: string }) => ThunkAction =
  (file) => async (dispatch: Dispatch) => {
    dispatch(uploadImageRequest());
    try {
      const signObjectRaw = {
        objectName: file.name,
        contentType: file.type,
        path: 'uploads/',
      };
      const signObject = objectToBase64(signObjectRaw, true);
      const result = await getSignedUrl(signObject);
      const { data } = result;
      const fileKey = data && data.fileKey;
      const presignedUrl = data && data.signedUrl;
      const xhr = new XMLHttpRequest();

      xhr.onreadystatechange = async () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            const imagePath = `${CONFIG_ENV.CDN_URL}/${fileKey}`;
            dispatch(
              patchUser({
                image: imagePath,
              })
            );
            dispatch(
              uploadImageSuccess({
                imagePath,
              })
            );
            !file?.noToast && toastSuccess('Profile image updated!');
            dispatch(setLocalZBDPfp(imagePath));
          } else {
            dispatch(
              uploadImageError({
                message: 'Unable to upload image at this time.',
              })
            );
            toastError('Unable to upload image at this time.');
          }
        }
      };

      xhr.open('PUT', presignedUrl);
      xhr.setRequestHeader(
        'x-amz-grant-read',
        'id=7b0810f7f30473c52ae8959925511b46ff176109f3e1fa2ca9f70b272d4e63252a103dfdae86983b4f3d38f90bd7b77c'
      );
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.send({
        uri: file.uri,
        type: file.type,
        name: file.name,
      });
    } catch (error) {
      toastError('Unable to upload image at this time.');
    }
  };
