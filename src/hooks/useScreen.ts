import { useWindowDimensions, Dimensions } from 'react-native';

export function useScreen() {
  const { width, height } = useWindowDimensions();

  // Fallback to Dimensions.get('window') if useWindowDimensions returns invalid values
  const fallback = Dimensions.get('window');
  const validWidth = width && width > 0 ? width : fallback.width;
  const validHeight = height && height > 0 ? height : fallback.height;

  const portraitWidth = Math.min(validWidth, validHeight);
  const portraitHeight = Math.max(validWidth, validHeight);

  return { screenWidth: portraitWidth, screenHeight: portraitHeight };
}
