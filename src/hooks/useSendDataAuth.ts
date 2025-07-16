import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

// Services
import { processAdvertisingIdentifiers, cacheIdentifiers } from '../services/advertising-identifiers';
import { newRelicLog } from '../services/new-relic';
import { sendLaunchDataAuth } from '../services/api';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Utils
import { zebe } from '../utils/zebe';
import { getErrorMessage } from '../utils/error-handler';

/**
 * Hook to send launch data after user authentication.
 * Currently handles advertising identifiers. To be extended if needed
 */
export const useSendDataAuth = () => {
  const userId = useSelector(selectAccountUserId);
  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (!userId) {
      hasProcessedRef.current = false;
      return;
    }
    if (hasProcessedRef.current) return;

    hasProcessedRef.current = true;

    const timeoutId = setTimeout(async () => {
      try {
        const identifiers = await processAdvertisingIdentifiers();

        if (identifiers && Object.keys(identifiers).length > 0) {
          const [error, result] = await zebe(sendLaunchDataAuth({ advertisingIdentifiers: identifiers }));

          if (error) {
            newRelicLog({
              eventName: 'send_data_auth_hook_failure',
              message: 'Failed to send launch data',
              error: getErrorMessage({ error }),
              metadata: { status: result?.status },
              identifiers,
            });
            return;
          }
          await cacheIdentifiers(identifiers);
          newRelicLog({
            eventName: 'send_data_auth_hook_success',
            message: 'Successfully sent launch data',
            metadata: { count: Object.keys(identifiers).length },
            identifiers,
          });
        }
      } catch (error) {
        newRelicLog({
          eventName: 'send_data_auth_hook_error',
          message: 'Error processing launch data in hook',
          error: getErrorMessage({ error }),
        });
      }
    }, 1000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [userId]);
};
