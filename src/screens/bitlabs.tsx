import React, { useCallback, useEffect, useState } from 'react';
import { BitLabsOfferWall } from 'bitlabs';
import { useSelector } from 'react-redux';
import { Platform } from 'react-native';
import { RouteProp } from '@react-navigation/native';

// Constants
import { CONFIG_ENV } from '../config/env';
import { version } from '../../package.json';

// Utils
import { pop } from '../router/navigation-service';
import { getAdId } from '../utils/analytics';
import { getVisitorData } from '../utils/get-visitor-data';

// Selectors
import { selectAppsflyerProps } from '../selectors/appSetting';
import { selectAccountUserId, selectAccountUsername } from '../selectors/account';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

type Props = {
  route?: RouteProp<{ params: { magicReceipts: boolean } }, 'params'>;
};

export const BitlabsScreen = ({ route }: Props) => {
  const userId = useSelector(selectAccountUserId);
  const username = useSelector(selectAccountUsername);
  const [idfa, setIdfa] = useState<string | undefined>();
  const [isSettingUp, setIsSettingUp] = useState(true);
  const [tags, setTags] = useState<{
    username?: string;
    visitor_id?: string;
    zbd_app_version?: string;
    af_media_source?: string;
    af_campaign?: string;
    platform?: string;
  }>({});
  const appsflyerProps = useSelector(selectAppsflyerProps);

  useAndroidBackButton(() => pop(2));

  const handleAdId = async () => {
    try {
      const adId = await getAdId();
      if (adId) setIdfa(adId as string);
      else setIsSettingUp(false);
    } catch (err) {
      setIsSettingUp(false);
      console.log('Error setting bitlabs id:', err);
    }
  };

  const handleInitTags = useCallback(async () => {
    const { visitorId } = await getVisitorData();
    const tags: {
      username: string;
      visitor_id?: string;
      zbd_app_version: string;
      platform: string;
      display_mode?: string;
    } = {
      username,
      visitor_id: visitorId,
      zbd_app_version: version,
      platform: Platform.OS,
      display_mode: route?.params?.magicReceipts ? 'magic_receipts' : 'surveys',
    };

    setTags(tags);
  }, [appsflyerProps, route?.params?.magicReceipts]);

  useEffect(() => {
    handleAdId();
    handleInitTags();
  }, []);
  if (!userId) return <></>;
  return (
    (idfa || !isSettingUp) &&
    tags.visitor_id && (
      <BitLabsOfferWall
        uid={userId}
        adId={idfa}
        tags={tags}
        token={CONFIG_ENV.BITLABS_API_TOKEN}
        onExitPressed={() => pop(2)} // To implement later
        onReward={(reward) => console.log(`Reward this time: ${reward}`)}
      />
    )
  );
};
