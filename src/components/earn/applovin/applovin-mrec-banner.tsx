import React, { memo, useCallback, useEffect, useState, useRef } from 'react';
import { useTheme } from 'styled-components';
import styled from 'styled-components/native';
import { AdFormat, AdView } from 'react-native-applovin-max';
import { View, ViewStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

// Components
import { Skeleton } from '../../atoms/skeleton';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';

// Utils
import { getErrorMessage } from '../../../utils/error-handler';

// Services
import { isToggleEnabledSmart } from '../../../services/unleash';
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';

// Constants
import { colors, spacing, typo, vars } from '../../../theme';
import { CONFIG_ENV } from '../../../config/env';
import { UNLEASH_APPLOVIN_INTER_MRED } from '../../../constants/unleash';

const bannerStyle: ViewStyle = {
  borderRadius: vars.borderRadius * 2,
  overflow: 'hidden',
};

const SkeletonWrapper = styled.View`
  width: 100%;
  height: auto;
  position: absolute;
  align-items: center;
  margin-left: -${spacing.base * 3}px;
  border-radius: ${vars.borderRadius}px;
`;

const BannerWrapper = styled.View`
  width: 100%;
  height: auto;
  overflow: hidden;
  align-items: center;
  padding: ${spacing.base * 2}px ${spacing.base * 2}px ${spacing.base * 3}px;
  border-radius: ${vars.borderRadius * 1.5}px;
  margin-top: ${spacing.base}px;
  background-color: ${({ theme }) => theme.colors.background8};
`;

const SponsoredContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin-top: ${spacing.base * 2.5}px;
`;

const SponsoredText = styled(PrimaryLabel)`
  font-size: ${typo.size.mini}px;
  color: ${({ theme }) => theme.colors.tertiaryText};
  margin-left: 4px;
  font-family: ${typo.main.semiBold};
`;

const AdIcon = styled.View`
  border-radius: 200px;
  height: 24px;
  width: 24px;
  background-color: ${colors.magicBlue};
  justify-content: center;
  align-items: center;
  margin-right: 2px;
`;

const AdLabel = styled(PrimaryLabel)`
  color: ${colors.white};
  font-size: ${typo.size.mini}px;
  margin-top: -1px;
`;

let viewIdCounter = 0;

export const AppLovinMrecBanner = memo(
  ({ wrapperStyle = {}, viewId }: { wrapperStyle?: ViewStyle; viewId?: number }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [failedLoading, setFailedLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const theme = useTheme();
    const [isEnabled, setIsEnabled] = useState(false);
    const adViewId = useRef(viewId ?? ++viewIdCounter);

    const handleIsEnabled = useCallback(async () => {
      const isApplovinBannersEnabled = (await isToggleEnabledSmart(UNLEASH_APPLOVIN_INTER_MRED)) as boolean;
      setIsEnabled(isApplovinBannersEnabled);
    }, []);

    const resetAdState = useCallback(() => {
      setIsLoading(true);
      setFailedLoading(false);
      setRefreshKey((prev) => prev + 1);
    }, []);

    useFocusEffect(
      useCallback(() => {
        resetAdState();
        handleIsEnabled();
      }, [resetAdState, handleIsEnabled])
    );

    useEffect(() => {
      handleIsEnabled();
    }, []);

    return (
      !failedLoading &&
      isEnabled && (
        <>
          <BannerWrapper style={wrapperStyle} key={refreshKey}>
            <View style={{ borderRadius: vars.borderRadius, overflow: 'hidden' }}>
              <AdView
                adUnitId={CONFIG_ENV.MREC_AD_UNIT_ID}
                adFormat={AdFormat.MREC}
                adViewId={adViewId.current}
                style={{
                  ...bannerStyle,
                  backgroundColor: theme.colors.background8,
                }}
                onAdLoaded={() => {
                  setIsLoading(false);
                }}
                onAdLoadFailed={(error) => {
                  newRelicLog({
                    message: `AppLovin MREC Banner failed to load: ${error.message}`,
                    eventName: 'app_applovin_mrec_banner_load_failed',
                    level: NewRelicLogLevel.Error,
                    error: getErrorMessage({ error }),
                  });
                  setFailedLoading(true);
                }}
              />
              {isLoading && (
                <SkeletonWrapper>
                  <Skeleton amount={1} height={250} width={300} />
                </SkeletonWrapper>
              )}
            </View>
            <SponsoredContainer>
              <AdIcon>
                <AdLabel>Ad</AdLabel>
              </AdIcon>
              <SponsoredText>Ads help us give better rewards.</SponsoredText>
            </SponsoredContainer>
          </BannerWrapper>
        </>
      )
    );
  }
);
