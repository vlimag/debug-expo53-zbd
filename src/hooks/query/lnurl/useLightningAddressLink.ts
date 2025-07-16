import { useMutation } from 'react-query';
import { Linking } from 'react-native';

// Utils
import { toastError } from '../../../utils/toast';

interface LightningAddressLinkParams {
  callback: string;
  k1: string;
  lnAddr: string;
  redirect?: string;
}

const fetchLightningAddressDetails = async ({ callback, k1, lnAddr, redirect }: LightningAddressLinkParams) => {
  // remove next line when THNDR fix this on their side
  const temporaryCallbackUrl = callback.replace('lnurll', 'https');
  const callbackUrl = `${temporaryCallbackUrl}${temporaryCallbackUrl.includes('?') ? '&' : '?'}k1=${k1}&la=${lnAddr}`;

  try {
    const lnServiceResponse = await fetch(callbackUrl);
    const lnServiceResponseJson = await lnServiceResponse.json();

    if (lnServiceResponseJson?.status === 'OK') {
      if (redirect) Linking.openURL(redirect);
      return lnServiceResponseJson;
    }
    throw new Error(lnServiceResponseJson?.reason || 'Unknown error');
  } catch (err) {
    toastError('Error on attempt to send lightning address');
    throw err;
  }
};

export const useLightningAddressLink = () => {
  return useMutation(fetchLightningAddressDetails);
};
