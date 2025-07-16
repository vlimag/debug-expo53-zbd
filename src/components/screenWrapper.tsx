import React from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';

// Components
import { TopPadding } from './atoms/top-padding';

// Selectors
import { selectTheme } from '../selectors/theme';

type ScreenWrapperProps = {
  style: Record<string, any>;
  children: any;
  noBottom: boolean;
  topEdge: Boolean;
  bgColor: string;
  topPadding?: Boolean;
  bgImage?: string;
  testID?: string;
  accessibilityLabel?: string;
};
const Wrapper = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ $bgColor }) => $bgColor};
`;

const ImageBackground = styled.ImageBackground`
  width: 100%;
  height: 100%;
`;

export const ScreenWrapper = ({
  style,
  children,
  noBottom,
  topPadding,
  topEdge,
  bgColor,
  bgImage = '',
  testID = '',
  accessibilityLabel = '',
}: ScreenWrapperProps) => {
  const theme = useSelector(selectTheme);
  const bg = bgColor || theme?.colors?.background || 'transparent';
  const edges = ['left', 'right'];
  !noBottom && edges.push('bottom');
  topEdge && edges.push('top');
  const wrapper = (
    <Wrapper
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      $bgColor={bgImage ? 'transparent' : bg}
      style={style}
      edges={edges}
      $theme={theme}
    >
      {topPadding && <TopPadding />}
      {children}
    </Wrapper>
  );
  return bgImage ? <ImageBackground source={bgImage}>{wrapper}</ImageBackground> : wrapper;
};
