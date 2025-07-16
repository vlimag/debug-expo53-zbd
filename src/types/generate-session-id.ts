import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export const generateSessionId = () => {
  let sessionId = 'no-session-id';
  let sessionIdError = '';
  try {
    sessionId = uuidv4();
  } catch (err) {
    console.log('Error generating session id', err);
    sessionIdError = String(err);
  }
  return { sessionId, sessionIdError };
};
