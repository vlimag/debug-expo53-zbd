import { AppEventsLogger, Params } from 'react-native-fbsdk-next';

// Types
import { NetRevenueType } from '../../types/launch-data';

// Constants
import { USD } from '../../constants/fiat';
import { EventProviders } from '../../constants/analytics';

// Analytics
import { trackUserNetRevenue, trackUserRevenue } from '../mixpanel/events';

export const trackRevenueConversionProxy = async ({ data }: { data: NetRevenueType }) => {
  const generalData: NetRevenueType = { ...data };

  // Appsflyer
  trackUserRevenue({
    ...generalData,
    af_revenue: data.conversion_value,
    af_currency: USD,
    analyticsTargets: [EventProviders.AppsFlyer],
  });

  // Firebase
  trackUserRevenue({
    ...generalData,
    value: data.conversion_value,
    currency: USD,
    analyticsTargets: [EventProviders.Firebase],
  });

  // Mixpanel
  trackUserRevenue({
    ...generalData,
    $revenue: data.conversion_value,
    currency: USD,
    analyticsTargets: [EventProviders.MixPanel],
  });

  // Facebook
  // In facebook we gotta track
  // the conversion with this specific method
  AppEventsLogger.logPurchase(data.conversion_value, USD, { ...generalData } as Params);
};

export const trackNetRevenueHelper = async ({ value }: { value: number }) => {
  // Appsflyer
  trackUserNetRevenue({
    af_revenue: value,
    af_currency: USD,
    analyticsTargets: [EventProviders.AppsFlyer],
  });

  // Firebase
  trackUserNetRevenue({
    value,
    currency: USD,
    analyticsTargets: [EventProviders.Firebase],
  });
};
