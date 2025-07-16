/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState, useEffect } from 'react';
import { FlatList, Text } from 'react-native';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import moment from 'moment';
import styled, { useTheme } from 'styled-components/native';

// Constants
import { colors, typo } from '../../../theme';
import { CONFIG_ENV } from '../../../config/env';

// Utils
import { getHubDBTable } from '../../../services/api';
import { truncate } from '../../../utils/string';

// Selectors
import { selectAccountUsername } from '../../../selectors/account';

// Assets
import trophy from '../../../assets/images/trophy.png';

const Container = styled.View`
  flex: 1;
`;

const YouText = styled.Text`
  color: ${colors.magicBlue};
  font-size: 14px;
  padding-right: 10px;
  font-family: ${typo.main.whyteBold};
`;

const Header = styled.Text`
  text-align: center;
  font-size: 28px;
  margin-bottom: 10px;
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const LastUpdated = styled.Text`
  text-align: center;
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const EntryContainer = styled.View`
  padding: 10px 0;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  border-bottom-width: 1px;
  border-bottom-color: #d9d9d9;
`;

const Rank = styled.Text`
  font-size: 14px;
  font-weight: bold;
  color: ${({ $theme }) => $theme.colors.textSecondary};
`;

const Gamertag = styled.Text`
  font-size: 14px;
  color: ${({ $theme }) => $theme.colors.textPrimary};
  flex: 1;
  text-align: left;
  padding-left: 10px;
`;

const Score = styled.Text`
  font-size: 12px;
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
`;

const ListWrapper = styled.View`
  max-height: 288px;
  margin-bottom: 20px;
  background-color: ${({ $theme }) => $theme.colors.background7};
  padding: 10px 15px;
  border-radius: 8px;
  margin-top: 20px;
`;

const TrophyIcon = styled(FastImage)`
  width: 18px;
  height: 18px;
  margin-right: 10px;
`;

const RankWrapper = styled.View`
  border-bottom-width: 1px;
  border-bottom-color: #d9d9d9;
`;

const RankHeader = styled.Text`
  font-size: 14px;
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
  text-align: center;
  margin: 3px 0px 8px 0px;
`;

type LeaderboardProps = {
  item: Record<string, any>;
  theme: Record<string, any>;
  username: string;
};

const LeaderboardEntry = ({ item, theme, username }: LeaderboardProps) => {
  return (
    <EntryContainer>
      <Rank $theme={theme}>{item.position}</Rank>
      <Gamertag $theme={theme}>
        {truncate(item.gamertag)}
        {item.gamertag === username && <YouText $theme={theme}> (You)</YouText>}
      </Gamertag>
      {item.position <= 5 && <TrophyIcon source={trophy} />}
      <Score $theme={theme}>
        {item.score.toLocaleString()}
        <Text
          style={{
            fontFamily: typo.main.whyteRegular,
          }}
        >
          {' '}
          sats
        </Text>
      </Score>
    </EntryContainer>
  );
};

export const BitlabsLeaderboard = () => {
  const username = useSelector(selectAccountUsername);
  const [leaderboard, setLeaderboard] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const theme = useTheme();

  const getLeaderboard = async () => {
    const leaderboard = await getHubDBTable(CONFIG_ENV.HUB_DB_BITLABS_LEADERBOARD);
    setLeaderboard(leaderboard.data?.data);
    const userEntry = leaderboard.data?.data.find((entry) => entry.gamertag === username);
    setUserRank(userEntry ? userEntry.position : null);
  };

  useEffect(() => {
    getLeaderboard();
  }, []);

  const renderItem = ({ item }) => {
    return <LeaderboardEntry username={username} item={item} theme={theme} />;
  };

  return (
    <Container>
      <Header $theme={theme}>Leaderboard</Header>
      <LastUpdated $theme={theme}>
        Last updated {moment(leaderboard?.[0].updated_at).format('MMM D [at] h:mmA')}
      </LastUpdated>
      <ListWrapper $theme={theme}>
        {userRank && (
          <RankWrapper>
            <RankHeader $theme={theme}>
              You are currently
              <Text
                style={{
                  color: colors.magicBlue,
                }}
              >
                {' '}
                Rank {userRank}
              </Text>
            </RankHeader>
          </RankWrapper>
        )}
        <FlatList
          nestedScrollEnabled
          data={leaderboard}
          renderItem={renderItem}
          keyExtractor={(item) => item.gamertag}
        />
      </ListWrapper>
    </Container>
  );
};
