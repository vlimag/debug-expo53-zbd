export type HubdbEarnPromos = {
  success: boolean;
  data: Array<{
    promo_unique_identifier: string;
    graphic_image: {
      url: string;
      width: number;
      height: number;
      altText: string;
      type: string;
    };
    bonus_color: string;
    start_date_est: number; // ms
    bonus_percentage: number; // ex: 50
    end_date_est: string; // ms
    type: {
      id: string;
      name: string;
      label: string;
      type: string;
      order: number;
    };
    title: string;
    os: {
      id: string;
      name: string;
      label: string;
      type: string;
      order: number;
    };
  }>;
};
