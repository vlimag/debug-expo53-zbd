export interface AdgateOffer {
  id: number;
  offer_id?: string | number;
  anchor: string;
  description: string;
  disclaimer?: string;
  requirements: string;
  confirmation_time?: string;
  pending_time?: number;
  web2mobile?: boolean;
  web2mobile_devices?: string[];
  is_game: boolean;
  click_url: string;
  icon_url?: string;
  categories: string;
  total_points: number;
  total_promotional_points?: number;
  sticky?: boolean;
  rank?: number;
  events?: object[];
  completed?: boolean;
  total_pending_points?: number;
  points?: number;
  hours_left?: number;
  app_metadata?: {
    categories: string[];
  } | null;
}

export interface AdgateHistoryOffer extends AdgateOffer {
  status?: string;
  completedAt?: string;
  events?: any[];
  started_on?: number;
  contact_url?: string;
}
