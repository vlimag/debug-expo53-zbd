import { AxiosInstance } from 'axios';

export type BaseGetType = {
  url: string;
  api: AxiosInstance;
};

export type BasePostType = {
  url: string;
  data?: Record<string, any> | Array<Record<string, any>>;
  api: AxiosInstance;
};
