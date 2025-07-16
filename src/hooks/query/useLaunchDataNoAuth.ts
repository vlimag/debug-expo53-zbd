import { useEffect, useMemo, useState } from 'react';
import { useQuery } from 'react-query';

// Services
import CacheService from '../../services/cache';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';
import { getNoAuthLaunchData } from '../../services/api';
import { isToggleEnabledSmart } from '../../services/unleash';

// Constants
import { UNLEASH_MAINTENANCE_BANNER } from '../../constants/unleash';
import { LAUNCH_DATA_NO_AUTH_CACHE_KEY } from '../../constants/cache';
import { MAGNETO_LAUNCH_NO_AUTH_DATA } from '../../constants/queries';
import { version } from '../../../package.json';

// Utils
import { zebe } from '../../utils/zebe';
import { extractMajorMinorVersion } from '../../utils/versions';

// Types
import { UseLaunchDataNoAuthReturnType } from '../../types/launch-data';

export const useLaunchDataNoAuth = (): UseLaunchDataNoAuthReturnType => {
  const [maintenanceBannerUnleash, setMaintenanceBannerUnleash] = useState(false);

  const handleUnleash = async () => {
    setMaintenanceBannerUnleash(await isToggleEnabledSmart(UNLEASH_MAINTENANCE_BANNER));
  };

  useEffect(() => {
    handleUnleash();
  }, []);

  const fetchLaunchData = async () => {
    try {
      const cachedData = await CacheService.getValue(LAUNCH_DATA_NO_AUTH_CACHE_KEY);
      const shouldRefetch = await CacheService.isOlderThanMinutes(LAUNCH_DATA_NO_AUTH_CACHE_KEY, 15);
      if (!shouldRefetch && cachedData) return cachedData;
      const [error, result] = await zebe(getNoAuthLaunchData());
      if (error) {
        newRelicLog({
          message: 'Failed to noAuth launch data',
          eventName: 'app_launch_data_no_auth_error',
          level: NewRelicLogLevel.Error,
          error,
        });
        return;
      }

      if (result?.data?.success) {
        const resultData = result.data.data;
        CacheService.setValue(LAUNCH_DATA_NO_AUTH_CACHE_KEY, resultData, { version });
        return resultData;
      }
    } catch (error) {
      console.error('Failed to get noAuth launch data:', error);
    }
  };

  const { data, isFetching, isLoading, error, isError } = useQuery({
    queryKey: [MAGNETO_LAUNCH_NO_AUTH_DATA],
    queryFn: fetchLaunchData,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: true,
  });

  const shouldBlockAppVersion = useMemo(
    () =>
      !isLoading &&
      !isError &&
      (data as { bannedVersions?: { data: { app_version: string }[] } })?.bannedVersions?.data
        ?.map((row) => row.app_version)
        .includes(extractMajorMinorVersion(version)),
    [data]
  );

  return {
    shouldBlockAppVersion,
    maintenanceBanner: (data as { maintenanceMode?: { data: { maintenance_banner: boolean } } })?.maintenanceMode?.data
      ?.maintenance_banner,
    fullMaintenance: (data as { maintenanceMode?: { data: { full_maintenance: boolean } } })?.maintenanceMode?.data
      ?.full_maintenance,
    maintenanceBannerUnleash,
    isFetching,
    isLoading,
    isError: error,
  };
};
