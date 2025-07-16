import React from 'react';
import { useSelector } from 'react-redux';

// Components
import { RedirectionScreen } from '../components/redirection-screen';

// Actions
import { closeRedirection } from '../actions/games';

// Selectors
import { selectRedirectionData, selectRedirectionIsOpen, selectRedirectionStartedAt } from '../selectors/games';

// Utils
import { openLink } from '../utils/gaming/go-to-url';

// Hooks
import { useAppDispatch } from '../hooks/redux';

export function RedirectionContainer(props) {
  const dispatch = useAppDispatch();
  const startedAt = useSelector(selectRedirectionStartedAt);
  const isOpen = useSelector(selectRedirectionIsOpen);
  const data = useSelector(selectRedirectionData);

  const handleGoToLink = () => {
    dispatch(closeRedirection());
    if (!data) return;
    openLink(data.url);
  };

  return isOpen ? (
    <RedirectionScreen
      startedAt={startedAt}
      title={data?.title ?? ''}
      url={data?.url ?? ''}
      onGoToLink={handleGoToLink}
      onCancel={() => dispatch(closeRedirection())}
      onTimeout={handleGoToLink}
      {...props}
    />
  ) : null;
}
