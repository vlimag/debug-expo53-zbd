import React from 'react';
import styled from 'styled-components/native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

// Constants
import { RESIZE_CONTAIN } from '../constants/image';
import { colors, spacing, typo } from '../theme';

// Components
import { PrimaryLabel } from './atoms/styled-atoms/styled';

// Assets
import coins3Img from '../assets/images/earn/coins3.png';

const Wrapper = styled.View`
  flex: 1;
`;

const EarningsLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.regular}px;
  margin-bottom: ${spacing.base * 1.5}px;
`;

const FullEarningsContainer = styled.View`
  gap: 10px;
  flex-flow: row;
  align-items: flex-end;
  margin-top: -14px;
`;

const CoinsImage = styled.Image`
  width: 34px;
  height: 42px;
`;

const PaidAmounts = styled.View`
  gap: 0px;
  margin-bottom: -2px;
`;

const SatsWrapper = styled.View<{ $hide: boolean }>`
  gap: 2px;
  flex-flow: row;
  align-items: flex-end;
  opacity: ${({ $hide }) => ($hide ? 0 : 1)};
`;

const SatsLabel = styled(PrimaryLabel)`
  font-size: 28px;
  margin-bottom: -6px;
  margin-right: -4px;
  font-family: ${typo.main.semiBold};
`;

const PaidUSDLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

export const BannerEarnings = ({
  mainAmount,
  isLoading,
  secondaryAmount,
  label,
  mainNumberInFiat,
}: {
  mainAmount: number;
  isLoading: boolean;
  secondaryAmount: string;
  label: string;
  mainNumberInFiat?: boolean;
}) => {
  return (
    <Wrapper>
      <EarningsLabel>{label}</EarningsLabel>
      <FullEarningsContainer>
        <CoinsImage source={coins3Img} resizeMode={RESIZE_CONTAIN} />
        <PaidAmounts>
          <SatsWrapper $hide={isLoading}>
            <SatsLabel>{mainAmount}</SatsLabel>
            {!mainNumberInFiat && <PrimaryLabel> sats</PrimaryLabel>}
          </SatsWrapper>
          {isLoading ? (
            <SkeletonPlaceholder speed={2500} highlightColor={colors.gray}>
              <SkeletonPlaceholder.Item width={60} height={16} borderRadius={10} opacity={0.3} />
            </SkeletonPlaceholder>
          ) : (
            <PaidUSDLabel>{secondaryAmount}</PaidUSDLabel>
          )}
        </PaidAmounts>
      </FullEarningsContainer>
    </Wrapper>
  );
};
