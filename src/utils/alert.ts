import { Alert } from 'react-native';
import type { AlertPropsType } from '../types/utils/alert';

export const alert = ({ title, description, actions, options }: AlertPropsType): any =>
  Alert.alert(title, description, actions, options);
