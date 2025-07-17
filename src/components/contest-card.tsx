import FastImage from '@d11/react-native-fast-image';
import React from 'react';
import { Linking } from 'react-native';
import styled from 'styled-components/native';

// Hooks
import { useAds } from '../hooks/query/useAds';
import { useZbdOffersMonthlyContest } from '../hooks/query/useZbdOffersMonthlyContest';

// Constants
import { ZBD_WEB_CONTESTS } from '../constants/app-links';
import { colors, spacing, typo, vars } from '../theme';

// Utils
import { formatFiatNoDecimals, formatSats } from '../utils/amounts';
import { invalidateContestQueries } from '../utils/contests';

// Assets
import bitcoinSideways from '../assets/images/bitcoin-sideways.png';
import moneyBag from '../assets/images/money-bag.png';
import sparkle from '../assets/images/sparkle.png';
import stacks from '../assets/images/stacks.png';

// Components
import { Button } from './atoms/button';
import { PrimaryLabel } from './atoms/styled-atoms/styled';
import { TimeLeftCard } from './time-left-card';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

const ContestCardWrapper = styled.View`
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${vars.borderRadius}px;
  padding: ${spacing.base * 2.2}px;
  margin: ${spacing.regular}px 24px 0px;
  gap: ${spacing.base}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: 24px;
  margin-top: 4px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  margin-top: -8px;
`;

const PrizeContainer = styled.View`
  align-items: center;
  justify-content: center;
  gap: ${spacing.base}px;
  background-color: ${({ theme }) => theme.colors.darkerCard};
  border-radius: 13px;
  height: 80px;
  margin: 6px 0px;
`;

const PrizeTitleContainer = styled.View`
  flex-direction: row;
  gap: 4px;
`;

const PrizeTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
  font-family: ${typo.main.whyteBold};
  position: relative;
`;

const PrizeDescription = styled(PrimaryLabel)`
  font-size: ${typo.size.medium3}px;
`;

const PrizeSmallDescription = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  margin-top: -8px;
`;

const PrizeLeftImage = styled(FastImage)`
  width: 27px;
  height: 27px;
  transform: scaleX(-1) scaleY(-1);
  position: relative;
  top: 7px;
`;

const PrizeRightImage = styled(FastImage)`
  width: 27px;
  height: 27px;
  position: relative;
  top: 7px;
`;

const ProgressContainer = styled.View`
  background-color: ${colors.lightGray2};
  border-radius: 40px;
  height: 8px;
  position: relative;
  margin-top: 12px;
  margin-right: 20px;
`;

const ProgressBarFill = styled.View<{ fillPercent: number }>`
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  border-radius: 40px;
  background-color: ${colors.yellow5};
  width: ${({ fillPercent }) => `${fillPercent}%`};
`;

const ProgressText = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  margin-top: -2px;
`;

const ProgressTextBold = styled(ProgressText)`
  font-family: ${typo.main.semiBold};
`;

const MultiplierBadge = styled.View`
  background-color: ${colors.yellow3};
  border-radius: 20px;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  z-index: 1;
  border: 1px solid ${colors.black};
  position: absolute;
  right: -20px;
  top: -8px;
`;

const MultiplierText = styled(PrimaryLabel)`
  font-size: ${typo.size.nano}px;
  font-family: ${typo.main.whyteBold};
  position: relative;
  left: 1px;
  color: ${colors.black};
`;

const MoneyBagImage = styled(FastImage)`
  width: 100px;
  height: 100px;
  position: absolute;
  top: -43px;
  right: 5px;
`;

const StacksImage = styled(FastImage)`
  width: 130px;
  height: 111px;
  position: absolute;
  top: -40px;
  right: -20px;
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)`
  top: -15px;
  left: 16px;
  height: 27px;
`;

const BitcoinSideways = styled(FastImage)`
  width: 18px;
  height: 19px;
  margin-right: 2px;
  position: relative;
  top: -1px;
`;

const onButtonPress = () => Linking.openURL(ZBD_WEB_CONTESTS);

export const ContestCard = ({ displayedInHomePage = false }: { displayedInHomePage?: boolean }) => {
  const { data: adsConfig } = useAds();

  const {
    contestUsdPrize,
    contestTitle,
    numberOfEntries,
    neededSatsForNextMultiplier,
    percentageCompleted,
    nextMultiplier,
    contestDeadline,
    hasContest,
    maxMultiplier,
  } = useZbdOffersMonthlyContest({ enabled: !!adsConfig?.gokart });

  if (!hasContest || !adsConfig?.gokart) return null;

  return (
    <ContestCardWrapper>
      {hasContest && (
        <TimeLeftCardWrapper
          endDate={contestDeadline}
          onFinish={invalidateContestQueries}
          prefixText='Next draw in '
          suffixText=''
          icon={<BitcoinSideways source={bitcoinSideways} />}
          style={{ backgroundColor: colors.yellow3, right: null }}
          textColor={colors.blackBlue}
        />
      )}
      {displayedInHomePage ? <StacksImage source={stacks} /> : <MoneyBagImage source={moneyBag} />}
      <Title>{contestTitle}</Title>
      <Description>Enter daily into this month's draw for:</Description>
      <PrizeContainer>
        <PrizeTitleContainer>
          <PrizeLeftImage source={sparkle} />
          <PrizeTitle>
            {formatFiatNoDecimals(contestUsdPrize)} <PrizeDescription>in prizes!</PrizeDescription>
          </PrizeTitle>
          <PrizeRightImage source={sparkle} />
        </PrizeTitleContainer>
        <PrizeSmallDescription>Your entries: {numberOfEntries}</PrizeSmallDescription>
      </PrizeContainer>
      <Button
        type={ButtonTypes.MAGIC_BLUE_BUTTON}
        label='Enter now + get 5 free sats!'
        onPress={onButtonPress}
      />
      <ProgressContainer>
        <ProgressBarFill fillPercent={percentageCompleted} />
        <MultiplierBadge>
          <MultiplierText>{nextMultiplier ?? maxMultiplier}x</MultiplierText>
        </MultiplierBadge>
      </ProgressContainer>
      <ProgressText>
        {nextMultiplier ? (
          <>
            Earn{' '}
            <ProgressTextBold>{formatSats(String(neededSatsForNextMultiplier))}</ProgressTextBold>{' '}
            more sats to <ProgressTextBold>{nextMultiplier}x your entries</ProgressTextBold>
          </>
        ) : (
          <>
            You've reached the maximum multiplier! <ProgressTextBold>Legend!</ProgressTextBold>
          </>
        )}
      </ProgressText>
    </ContestCardWrapper>
  );
};
