export type TransformErrStringParamType = {
  response?: {
    data: Record<string, any>;
    status: number;
    config: {
      url: string;
      method: string;
    };
  };
  message?: string;
};
