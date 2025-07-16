/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View } from 'react-native-animatable';
import React, { useEffect } from 'react';
import { useTheme } from 'styled-components/native';
import Intercom, { Space } from '@intercom/intercom-react-native';
import { ActivityIndicator, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';

// Hooks
import { useAppDispatch } from '../hooks/redux';

// Actions
import { fetchStatements } from '../actions/compliance';

// Selectors
import { selectIsFetchingStatements, selectStatements } from '../selectors/compliance';

// Components
import { ListItem } from '../components/list-item';
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack, navigate } from '../router/navigation-service';
import { formatDateToFullMonthYear } from '../utils/datetime';

// Constants
import { spacing } from '../theme';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS, REMIX } from '../constants/icons';
import { WEB_VIEW_ROUTE } from '../constants/routes';
import { STATEMENTS_SCREEN_WRAPPER } from '../constants/tests';

const handlePress = async ({ url }: { url: string }) => navigate(WEB_VIEW_ROUTE, { uri: url });

export function StatementsScreen() {
  const theme = useTheme();
  const statements = useSelector(selectStatements);
  const isFetching = useSelector(selectIsFetchingStatements);
  useAndroidBackButton();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchStatements());
  }, []);

  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        title="Statements"
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={theme.colors.textPrimary}
      />
      <TopPadding />
      <ScrollView
        testID={STATEMENTS_SCREEN_WRAPPER}
        contentContainerStyle={{
          justifyContent: 'flex-start',
        }}
      >
        {isFetching ? (
          <ActivityIndicator />
        ) : (
          statements?.map((item, index) => (
            <ListItem
              bold
              showRightIcon
              redirect
              label={formatDateToFullMonthYear({ date: item.date })}
              key={item.id}
              isLastItem={index === statements.length - 1}
              onPress={() => handlePress({ url: item.link })}
              iconType={REMIX}
              iconName={ICONS.RMX_FILE}
            />
          ))
        )}
        <View style={{ paddingHorizontal: spacing.base * 3 }}>
          <Button
            label="Request current statement"
            onPress={() => Intercom.presentSpace(Space.home)}
            isLoading={isFetching}
            style={{
              marginTop: 40,
              marginBottom: 20,
            }}
            type={PRIMARY_BUTTON}
          />
        </View>
      </ScrollView>
    </ScreenWrapperContainer>
  );
}
