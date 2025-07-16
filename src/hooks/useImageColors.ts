import { useEffect, useState } from 'react';
// Todo: Update library and build android after expo upgrading expo to 0.51
import ImageColors from 'react-native-image-colors';

// Constants
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import { colors as themeColors } from '../theme';

// Services
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

export const useImageColors = ({ imageUrl, fallbackColor }: { imageUrl: string; fallbackColor?: string }) => {
  const [colors, setColors] = useState<{ primary: string | null; secondary: string | null }>({
    primary: fallbackColor || themeColors.offWhite,
    secondary: fallbackColor || themeColors.offWhite,
  });

  const calculateColors = async ({ imageUrl, fallbackColor }: { imageUrl: string; fallbackColor?: string }) => {
    try {
      const result = await ImageColors.getColors(imageUrl, {
        fallback: fallbackColor || themeColors.offWhite,
        cache: true,
        key: imageUrl,
      });
      if (!result) throw new Error('Get colors result are empty');
      if (result.platform === PLATFORM_ANDROID) {
        setColors({ primary: result.dominant, secondary: result.average });
      }
      if (result.platform === PLATFORM_IOS) {
        setColors({ primary: result.primary, secondary: result.detail });
      }
    } catch (error) {
      newRelicLog({
        message: 'Error on attempt to calculate used image colors',
        eventName: 'app_image_colors_error',
        level: NewRelicLogLevel.Error,
        error,
      });
    }
  };

  useEffect(() => {
    calculateColors({ imageUrl, fallbackColor });
  }, [imageUrl, fallbackColor]);

  return colors;
};
