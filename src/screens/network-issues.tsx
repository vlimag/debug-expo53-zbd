import React from 'react';

// Components
import { GenericIssue } from '../components/generic-issue';
import { useNetworkRetry } from '../hooks/useNetworkRetry';

export const NetworkIssuesScreen = () => {
  const { refetch, isLoading, isRefetching } = useNetworkRetry();

  return (
    <GenericIssue
      title="Network Issues"
      description="We’re having trouble connecting to your network. Please try again or consider switching to a different network."
      buttonLabel="Test Connection"
      buttonOnClick={refetch}
      buttonIsLoading={isLoading || isRefetching}
    />
  );
};
