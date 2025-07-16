import { useState, useEffect } from 'react';
import { Image } from 'react-native';

const useDynamicLocalImageHeight = (imageSource, width) => {
  const [imageHeight, setImageHeight] = useState(null);

  useEffect(() => {
    if (!imageSource || !width) return;
    const source = Image.resolveAssetSource(imageSource);

    if (source && source.width && source.height) {
      // Calculate the height based on the image ratio
      const calculatedHeight = (source.height / source.width) * width;
      setImageHeight(calculatedHeight);
    }
  }, [imageSource, width]);
  return imageHeight;
};

export default useDynamicLocalImageHeight;
