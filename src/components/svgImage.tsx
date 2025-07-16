import React, { useState, useEffect } from 'react';
import { SvgXml } from 'react-native-svg';
import axios from 'axios';
import { colors } from '../theme';

const SvgImage = ({
  uri,
  width = 30,
  height = 30,
  color = colors.white,
}: {
  uri: string;
  width: number;
  height: number;
  color?: string;
}) => {
  const [svgData, setSvgData] = useState(null);

  useEffect(() => {
    const fetchSvgData = async () => {
      try {
        const response = await axios.get(uri);
        const coloredSvgData = response.data.replace(/#([0-9a-f]{6})/gi, color);
        setSvgData(coloredSvgData);
      } catch (error) {
        console.error(`Error in fetching SVG data: ${error}`);
      }
    };

    fetchSvgData();
  }, [uri, color]);

  if (svgData === null) {
    return null;
  }

  return <SvgXml xml={svgData} width={width} height={height} />;
};

export default SvgImage;
