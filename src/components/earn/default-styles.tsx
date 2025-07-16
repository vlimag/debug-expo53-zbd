import Animated from 'react-native-reanimated';
import styled from 'styled-components/native';

// Constants
import { spacing } from '../../theme';

export const OutterAnimatedCard = styled(Animated.View)`
  margin: 0px ${spacing.base * 3}px;
`;
