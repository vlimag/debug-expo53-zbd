import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useMemo } from 'react';
import { TapSdkAdapter, TapUserAttributes, TapSdkReward, TapSdkUI } from 'react-native-tapresearch';

export type Placement = boolean;

const PLACEMENT = 'earn-tab';

interface TapResearchContextValue {
  showContentForPlacement: () => void;
  sendUserAttributes: (userAttributes: TapUserAttributes, clearPreviousAttributes: boolean) => void;
  setUniqueUserIdentifier: (userIdentifier: string) => void;
  rewards: TapSdkReward[];
  clearRewards: () => void;
  placement: boolean;
  isLoading: boolean;
}

const TapResearchContext = createContext<TapResearchContextValue | undefined>(undefined);

export const useTapResearch = (): TapResearchContextValue => {
  const context = useContext(TapResearchContext);
  if (!context) {
    throw new Error('useTapResearch must be used within a TapResearchProvider');
  }
  return context;
};

interface TapResearchProviderProps {
  children: ReactNode;
  apiToken: string;
  userIdentifier: string;
}

const defaultContextValue: TapResearchContextValue = {
  showContentForPlacement: () => {},
  sendUserAttributes: () => {},
  setUniqueUserIdentifier: () => {},
  rewards: [],
  clearRewards: () => {},
  placement: false,
  isLoading: false,
};

export const TapResearchProvider: React.FC<TapResearchProviderProps> = ({ children, apiToken, userIdentifier }) => {
  const [rewards, setRewards] = useState<TapSdkReward[]>([]);
  const [placement, setPlacement] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  const initializeSdk = async () => {
    try {
      // If either apiToken or userIdentifier is empty/null, don't initialize
      if (!apiToken?.trim() || !userIdentifier?.trim()) {
        console.warn('TapResearch: Missing required initialization parameters', { apiToken, userIdentifier });
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      TapSdkAdapter.initializeSdk(apiToken, userIdentifier, null, false);
      setIsInitialized(true);
    } catch (error) {
      console.error('Error initializing TapResearch SDK:', error);
      setIsInitialized(false);
    } finally {
      setIsLoading(false);
    }
  };

  const getPlacement = useCallback(async () => {
    if (!isInitialized) return;

    try {
      const hasPlacement = await TapSdkAdapter.canShowContentForPlacement(PLACEMENT);
      setPlacement(hasPlacement);
    } catch (error) {
      console.error('Error checking TapResearch placement:', error);
      setPlacement(false);
    }
  }, [isInitialized]);

  useEffect(() => {
    initializeSdk();
  }, [apiToken, userIdentifier]);

  const onContentDismissed = useCallback(() => {}, []);

  const onDidReceiveRewards = useCallback(async (rewards: TapSdkReward[]) => {
    setRewards(rewards);
  }, []);

  const clearRewards = useCallback(() => {
    setRewards([]);
  }, []);

  const showContentForPlacement = useCallback(() => {
    if (!isInitialized) {
      console.warn('TapResearch: Cannot show content - SDK not initialized');
      return;
    }
    TapSdkAdapter.showContentForPlacement(PLACEMENT);
  }, [isInitialized]);

  const value = useMemo(
    () => ({
      showContentForPlacement,
      sendUserAttributes: TapSdkAdapter.sendUserAttributes,
      setUniqueUserIdentifier: TapSdkAdapter.setUniqueUserIdentifier,
      rewards,
      clearRewards,
      placement,
      isLoading,
    }),
    [showContentForPlacement, rewards, clearRewards, placement, isLoading]
  );

  // If missing required params, render children with default context
  if (!apiToken?.trim() || !userIdentifier?.trim()) {
    return <TapResearchContext.Provider value={defaultContextValue}>{children}</TapResearchContext.Provider>;
  }

  return (
    <TapResearchContext.Provider value={value}>
      {children}
      <TapSdkUI
        onDidReceiveRewards={onDidReceiveRewards}
        onContentDismissed={onContentDismissed}
        onTapResearchSdkReady={getPlacement}
        onDidReceiveQQResponse={() => {}}
        onDidReceiveError={() => {}}
        onContentShown={() => {}}
      />
    </TapResearchContext.Provider>
  );
};
