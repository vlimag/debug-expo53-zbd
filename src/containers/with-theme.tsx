/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo } from 'react';
import { connect } from 'react-redux';

// DEPRECATED
// Theme is now used via the useTheme hook
export const withTheme = (ComposedComponent: React.ComponentType<any>): React.FC<any> => {
  const WithThemeContainer: React.FC<any> = (props) => {
    return <ComposedComponent {...props} />;
  };

  const mapStateToProps = (state) => ({
    theme: state.theme,
  });

  return connect(mapStateToProps)(memo(WithThemeContainer));
};
