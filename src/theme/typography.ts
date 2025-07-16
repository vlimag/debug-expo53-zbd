/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { responsiveFontSize } from 'react-native-responsive-dimensions';

export const typography = {
  main: {
    // Inter font family
    bold: 'ABCWhyte-Bold',
    black: 'ABCWhyte-Bold',
    medium: 'ABCWhyte-Regular',
    regular: 'ABCWhyte-Regular',
    semiBold: 'ABCWhyte-Bold',
    // Whyte font family
    whyteBold: 'ABCWhyte-Bold',
    whyteSuper: 'ABCWhyte-Super',
    whyteRegular: 'ABCWhyte-Regular',
  },
  size: {
    // General font sizes
    pico: 8,
    nano: 10,
    mini: 10.5,
    tiny: 12,
    small: 13,
    middle: 14,
    regular: 15,
    medium: 16,
    medium2: 18,
    medium3: 20,
    medium4: 22,
    large: 25,
    large1: 28,
    large2: 31.5,
    large3: 36,
    extraLarge: 39,
    extraLarge2: 49,
    // Extraneous TODO: REMOVE
    largeResponsive: responsiveFontSize(3) as any,
  },
  letterSpacing: {
    // General letter spacing sizes
    extraTight: -1,
    tight: -0.5,
    tighter: -0.25,
    looser: 0.25,
    loose: 0.5,
    extraLoose: 1,
  },
  lineHeight: {
    // General line height sizes
    // TODO: expand and refactor to flow
    general: 0.5,
  },
};
