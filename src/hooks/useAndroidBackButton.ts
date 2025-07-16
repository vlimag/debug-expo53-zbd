import { useEffect } from 'react';
import { useSelector } from 'react-redux';

// Actions
import { setPayRequestAction } from '../actions/app-setting';
import { clearBottomSheet } from '../actions/in-app-bottom-sheet';

// Selectors
import { selectPayRequestAction } from '../selectors/appSetting';
import { selectInAppBottomSheet } from '../selectors/in-app-bottom-sheet';

// Utils
import { goBack } from '../router/navigation-service';
import { backHandler } from '../utils/backHandler';

// Hooks
import { useAppDispatch } from './redux';

export const useAndroidBackButton = (customAction?: null | (() => void), disable?: boolean) => {
  const inAppBottomSheet = useSelector(selectInAppBottomSheet);
  const payRequestAction = useSelector(selectPayRequestAction);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const onBackButtonPressAndroid = () => {
      if (disable) return true;
      if (inAppBottomSheet.component || inAppBottomSheet.webpage) {
        dispatch(clearBottomSheet());
        return true;
      }

      if (payRequestAction) {
        dispatch(setPayRequestAction(false));
        return true;
      }

      if (customAction) {
        customAction();
        return true;
      }

      goBack();
      return true;
    };

    const backHandlerEvt = backHandler.addEventListener('hardwareBackPress', onBackButtonPressAndroid);
    return () => backHandlerEvt?.remove();
  }, [inAppBottomSheet, payRequestAction]);
  return goBack;
};
