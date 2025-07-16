import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Star = ({ selected = false }: { selected?: boolean }) => (
  <Svg width={47} height={45} fill="none" style={{ margin: 5 }}>
    <Path
      fill={selected ? '#F7C645' : '#EDEDED'}
      stroke="#000"
      strokeMiterlimit={10}
      d="m23.828 2 6.741 13.729 15.08 2.2-10.914 10.685L37.311 43.7 23.828 36.58 10.338 43.7l2.576-15.086L2 17.93l15.08-2.2L23.828 2Z"
    />
    <Path
      fill="#000"
      d="M21.505 24.657c.417 0 .758-1.54.758-3.437 0-1.896-.341-3.437-.758-3.437s-.757 1.541-.757 3.437.34 3.437.757 3.437ZM25.76 24.657c.416 0 .757-1.54.757-3.437 0-1.896-.341-3.437-.758-3.437-.416 0-.757 1.541-.757 3.437s.34 3.437.757 3.437Z"
    />
    <Path
      stroke="#000"
      strokeLinejoin="round"
      d="M29.32 26.166c0 3.133-2.544 5.67-5.688 5.67-3.143 0-5.687-2.537-5.687-5.67"
    />
  </Svg>
);
