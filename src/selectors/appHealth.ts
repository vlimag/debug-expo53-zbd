import { AppHealthRootType } from '../reducers/health';

export const selectAppError = (state: { health: AppHealthRootType }) => state.health.error;
