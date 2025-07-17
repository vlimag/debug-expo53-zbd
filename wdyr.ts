import { WDYR_SHOULD_DEBUG_ALL } from '@env';
import React from 'react';

if (__DEV__) {
  const whyDidYouRender = require('@welldone-software/why-did-you-render');
  const ReactRedux = require('react-redux');
  const isEnabled = !!WDYR_SHOULD_DEBUG_ALL;
  whyDidYouRender(React, {
    trackAllPureComponents: isEnabled,
    trackExtraHooks: isEnabled ? [[ReactRedux, 'useSelector']] : [],
  });
}
