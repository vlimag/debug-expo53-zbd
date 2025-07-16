import { ErrorType } from './error';

type RedirectionData = {
  url: string;
  title: string;
} | null;

export type GamesRootType = {
  all: Array<{
    country: {
      label: string;
    };
  }>;
  featured: Array<unknown>;
  featuredError: ErrorType;
  featuredLoading: boolean;
  featuredEarn: Array<unknown>;
  featuredHome?: Array<unknown>;
  promoBanner: Array<unknown>;
  blog: Array<{
    country: {
      label: string;
    };
    marketing_campaign: string;
    ios_redirect_url: string;
  }>;
  blogError: ErrorType;
  blogLoading: boolean;
  subsection: unknown;
  subsectionLoading: boolean;
  allLoading: boolean;
  featuredEarnLoading: boolean;
  redirection: {
    startedAt: unknown;
    data: RedirectionData;
  };
  featuredEarnError: ErrorType;
};
