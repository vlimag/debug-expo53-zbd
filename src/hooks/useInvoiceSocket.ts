import { useEffect, useRef } from 'react';
import { CONFIG_ENV } from '../config/env';
import { PAYMENT_RECEIVED_ROUTE } from '../constants/routes';
import { INT_WS_PAYMENT_SUCCESS, INT_WS_SUBSCRIBE_TO_INVOICE } from '../constants/ws-events';
import { navigate } from '../router/navigation-service';
import { toastError } from '../utils/toast';

export const useInvoiceSocket = (
  walletData: Record<string, any>,
  invoice: String,
  customSuccessAction?: (...args: Array<any>) => any
) => {
  const ws = useRef(null);

  useEffect(() => {
    if (invoice && !ws.current) {
      // eslint-disable-next-line no-undef
      ws.current = new WebSocket(CONFIG_ENV.WS_BASE_URL);

      if (ws.current) {
        // On Connect to WebSocket Server
        ws.current.onopen = () => {
          const invoiceConnection = JSON.stringify({
            type: INT_WS_SUBSCRIBE_TO_INVOICE,
            data: `${walletData.id}::${invoice}`,
          });
          // Send Invoice
          ws.current.send(invoiceConnection);
        };

        ws.current.onmessage = (event: Record<string, any>) => {
          // Parse Data
          const dataObj = JSON.parse(event.data);

          // If payment is successful
          if (dataObj.type === INT_WS_PAYMENT_SUCCESS) {
            const { confirmedAt, invoice: auxInvoice } = dataObj.data;

            if (invoice === auxInvoice && confirmedAt) {
              if (customSuccessAction) customSuccessAction();
              else navigate(PAYMENT_RECEIVED_ROUTE);
              // 1000 Normal WS closure
              // https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent#Status_codes
              // Only allowed 123 bytes on the close of the socket
              ws.current.close(1000, walletData.id);
            }
          }
        };

        ws.current.onerror = () => {
          toastError('Error connecting to payment update server. Retrying...');
        };
      }
    }

    // on unmount
    return () => {
      // cleanup websocket
      if (ws?.current) {
        // send disconnecting payload
        ws.current.send(
          JSON.stringify({
            type: 'disconnect',
            data: invoice,
          })
        );
        // close WS connection client-side
        ws.current.close(1000, walletData.id);
      }
    };
  }, [invoice]);
};
