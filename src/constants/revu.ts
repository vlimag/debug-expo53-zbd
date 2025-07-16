/**
 * Revu has 2 offer wall IDs, one to be used to fetch offers in the client,
 * the other to launch revu in the browser (827) - the one we process postbacks for
 */

export const REVU_OFFERS_URL = (userId: string, visitorId: string) =>
  `https://publishers.revenueuniverse.com/mobile/827/offers?uid=${userId}&sid3=${visitorId}&affiliate=8098`;
