import React, { memo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from 'styled-components';

export const InfoIcon = memo(() => {
  const theme = useTheme();
  return (
    <Svg width={8} height={8}>
      <Path
        fill={theme.colors.tertiaryText}
        d="M4 8a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-5a.6.6 0 1 0 0-1.2A.6.6 0 0 0 4 3Zm.8 2.2h-.4V3.4H3.2v.8h.4v1h-.4V6h1.6v-.8Z"
      />
    </Svg>
  );
});
