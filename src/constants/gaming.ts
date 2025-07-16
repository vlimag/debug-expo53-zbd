import { Platform } from 'react-native';
import { PLATFORM_ANDROID } from './platform';

export const GUIDES = 'guides';

export const ANNOUNCEMENTS = 'announcements';

export const EVENTS = 'events';

export const DISCOVER_COPY = Platform.OS === PLATFORM_ANDROID ? 'Featured Games' : 'Discover More';

export const ADJOE_COPY = 'Time-Rewarded Games';
