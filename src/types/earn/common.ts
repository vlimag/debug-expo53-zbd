export enum OfferwallType {
  adgate = 'adgate',
  adjoe_apps = 'adjoe_apps',
  adjoe = 'adjoe',
  bitlabs = 'bitlabs',
  poll = 'poll',
  tap = 'tap',
  cpx = 'cpx',
  all = 'all',
  surveys = 'surveys',
  quests = 'quests',
  video = 'video',
  custom = 'custom',
  custom_everflow = 'custom_everflow',
  bitlabs_magic_receipts = 'bitlabs_magic_receipts',
  playtime_quest = 'playtime_quest',
  fwb = 'fwb', // Friends with benefits
  revu = 'revu',
  zbd_offers = 'zbd_offers',
  tyr = 'tyr',
  maf = 'maf', // Mychips (by MAF)
  zbd_arcade = 'zbd_arcade',
  prime = 'prime',
  adgem = 'adgem',
  loyalty_program = 'loyalty_program',
}

export interface CashOutData {
  text: string;
  imageSrc?: string;
  imageRemoteSrc?: string;
  imageWidth: number;
  imageHeight: number;
  isCustomOffer?: boolean;
  bonusMultiplier?: number;
  onPress: () => void;
  flag?: string;
  order?: number;
}

export type OfferWall = keyof typeof OfferwallType;
