import React, { useCallback, useEffect } from 'react';
import { RouteProp } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { ActivityIndicator } from 'react-native';

// Components
import styled from 'styled-components/native';
import { GenericIssue } from '../components/generic-issue';

// Hooks
import { useNetworkRetry } from '../hooks/useNetworkRetry';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Constants
import { CANNOT_SERVE_USERS_IN_YOUR_REGION } from '../constants/messages';

// Utils
import { toastFlags } from '../utils/toast';
import { useIpAddress } from '../hooks/useIpAddress';
import { colors, typo } from '../theme';

// Analytics
import { trackUnsupportedRegion } from '../analytics/mixpanel/events';

const Wrapper = styled.View`
  align-items: center;
  margin-top: 25px;
`;

const Subtitle = styled.Text`
  font-size: ${typo.size.middle}px;
  text-align: center;
  font-family: ${typo.main.regular};
`;

const BoldFont = styled(Subtitle)`
  margin-top: 5px;
  font-family: ${typo.main.whyteBold};
`;

const SubtitleTwo = styled.Text`
  font-size: ${typo.size.nano}px;
  text-align: center;
  font-family: ${typo.main.regular};
  color: ${colors.lightGray6};
  margin-top: 25px;
`;

type Props = {
  route: RouteProp<{ params: { region?: string; customBackRoute?: string } }, 'params'>;
};

export const ForbiddenRegionScreen = ({ route }: Props) => {
  const userId = useSelector(selectAccountUserId);
  const { refetch, isLoading, isRefetching } = useNetworkRetry(CANNOT_SERVE_USERS_IN_YOUR_REGION);
  const { data: dataIpAddress, isLoading: isLoadingIpAddress, isError: isErrorIpAddress } = useIpAddress();
  const region = route.params?.region;
  const customBackRoute = route.params?.customBackRoute;

  useEffect(() => {
    trackUnsupportedRegion({ ip_address: dataIpAddress || 'Unknown' });
  }, []);

  const onRetry = useCallback(() => {
    toastFlags.altertedUserOfUnsupportedRegion = false;
    refetch();
  }, []);

  return (
    <GenericIssue
      ableToNavigateBack={!userId}
      customBackRoute={customBackRoute}
      title="Unsupported Region"
      description={
        <>
          You are trying to access ZBD from an IP address in an unsupported region. If you believe this is a mistake,
          please try connecting to a different network. {'\n\n'}
          US ONLY: ZBD is not available in New York.
        </>
      }
      buttonLabel="Try Again"
      buttonOnClick={userId ? onRetry : undefined}
      buttonIsLoading={isLoading || isRefetching}
    >
      <Wrapper>
        {isLoadingIpAddress && !isErrorIpAddress ? (
          <ActivityIndicator />
        ) : (
          <>
            {region && (
              <>
                <BoldFont>Region</BoldFont>
                <Subtitle>{region}</Subtitle>
              </>
            )}
            <BoldFont style={{ marginTop: region ? 10 : 5 }}>IP*</BoldFont>
            <Subtitle>{dataIpAddress ?? 'Unknown'}</Subtitle>
            <SubtitleTwo>
              *You can check your IP’s location by searching for “What is my IP address?” on your favorite search engine
              (e.g. Google)
            </SubtitleTwo>
          </>
        )}
      </Wrapper>
    </GenericIssue>
  );
};
