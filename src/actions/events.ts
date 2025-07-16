// Actions
import { BOTTOM_NAV_ROUTE_NAME, ROUTE_NAME, SET_HAS_RENDERED_SCREEN } from '../constants/actions';

export const setHasRenderedScreen = (hasRendered = true) => ({
  type: SET_HAS_RENDERED_SCREEN,
  payload: { flag: hasRendered },
});

export const setRouteName = (routeName: string) => ({
  type: ROUTE_NAME,
  payload: { routeName },
});

export const setBottomNavRouteName = (bottomNavRouteName: string) => ({
  type: BOTTOM_NAV_ROUTE_NAME,
  payload: { bottomNavRouteName },
});
