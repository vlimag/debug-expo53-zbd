import axios from 'axios';
import compareVersions from 'compare-versions';
import { version } from '../../package.json';
import { MOBILE_WALLET_VERSIONS } from '../constants/versions';
import { CONFIG_ENV } from '../config/env';

const getVersions = async () => {
  try {
    const { data } = await axios.get(MOBILE_WALLET_VERSIONS);
    return data;
  } catch (err) {
    console.log(err.message);
    return false;
  }
};

export const isValidAppVersion = async (): Promise<boolean> => {
  const allVersions = await getVersions();

  // if cannot get version, just let user keep using the app
  if (!allVersions) {
    return true;
  }

  const versionReq: {
    minVersion: string;
    deprecated: Array<string>;
  } = allVersions[CONFIG_ENV.VERSION_ENV];
  const isDeprecated = versionReq.deprecated.includes(version);

  // if it's deprecated or invalid format return false
  if (isDeprecated || !compareVersions.validate(version)) {
    return false;
  }

  return compareVersions.compare(version, versionReq.minVersion, '>=');
};

export const extractMajorMinorVersion = (fullVersion: string) => {
  const [major, minor] = fullVersion.split('.');
  return `${major}.${minor}`;
};
