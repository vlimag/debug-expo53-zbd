import { useSelector } from 'react-redux';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { CONFIG_ENV } from '../config/env';
import { useGetHubDbData } from './useHubDBTableData';

// Selectors
import { selectAccountUserId } from '../selectors/account';

const LEARN_SECTION_STORAGE_KEY = (userId: string) => `learn_section_${userId}`;

export const useLearnSection = () => {
  const userId = useSelector(selectAccountUserId);
  const { data: learnData } = useGetHubDbData(CONFIG_ENV.HB_LEARN);
  const [data, setData] = useState([]);

  // parse data from hubdb
  const parsedLearnData = useMemo(() => {
    if (!learnData) return null;
    return learnData
      .map(({ text, type, graphic, youtube_url, intercom_id }) => ({
        text,
        label: type && type.label,
        youtubeUrl: youtube_url,
        intercomId: intercom_id,
        img: {
          height: graphic && graphic.height,
          width: graphic && graphic.width,
          src: graphic && graphic.url,
        },
      }))
      .filter(
        ({ text, label, youtubeUrl, intercomId, img }) =>
          text && label && img && img.height && img.width && img.src && (youtubeUrl || intercomId)
      );
  }, [learnData]);

  // save storage key, unique per user id
  const storageKey = useMemo(() => LEARN_SECTION_STORAGE_KEY(userId), [userId]);

  // once we have data, parse against watched data and set state
  useEffect(() => {
    (async () => {
      if (parsedLearnData?.length) {
        const watchedLearnItems = JSON.parse((await AsyncStorage.getItem(storageKey)) ?? '[]') as Array<string>;
        setData(parsedLearnData.filter(({ text }) => !watchedLearnItems.includes(text)));
      }
    })();
  }, [parsedLearnData, storageKey]);

  // mark data as seen and update state with new data
  const markAsSeen = useCallback(async () => {
    /*
      commented out for now 

      const watchedLearnItems = JSON.parse((await AsyncStorage.getItem(storageKey)) ?? '[]') as Array<string>;

      if (!watchedLearnItems.includes(text)) {
        watchedLearnItems.push(text);
        await AsyncStorage.setItem(storageKey, JSON.stringify(watchedLearnItems));
        setData((data) => data.filter((item) => item.text !== text));
      } */
  }, [userId]);

  return { data, markAsSeen };
};
