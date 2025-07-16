import React from 'react';

// Components
import { NavBarContainer } from '../../../containers/nav-bar';
import { ScreenWrapperContainer } from '../../../containers/screenWrapper';
import { TopPadding } from '../../../components/atoms/top-padding';

// Constants
import { ICONS } from '../../../constants/icons';
import { ZBD_OFFERS_QUESTS_ROUTE_WRAPPER_ID } from '../../../constants/tests';

// Hooks
import { useAndroidBackButton } from '../../../hooks/useAndroidBackButton';
import { useTrackScreenViews } from '../../../hooks/useTrackScreenView';

// Utils
import { goBack } from '../../../router/navigation-service';
import { QuestsNavigator } from '../../../router/quests-navigator';

export const QuestsScreen = () => {
  useAndroidBackButton();
  useTrackScreenViews();
  return (
    <ScreenWrapperContainer testID={ZBD_OFFERS_QUESTS_ROUTE_WRAPPER_ID} noBottom>
      <NavBarContainer
        animated
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        isTransparentBackground
        title="Quests"
      />
      <TopPadding />
      <QuestsNavigator />
    </ScreenWrapperContainer>
  );
};
