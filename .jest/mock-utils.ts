export const mockSuccessResponse = <T>(response: T): Promise<{
  data: T;
  status: number;
  statusText: string;
  headers: any;
  config: any;
}> =>
  new Promise((resolve) => {
    resolve({
      data: response,
      status: 200,
      statusText: 'OK',
      headers: {},
      config: { headers: {} },
    });
  });
export const mockSuccessResponseCustom = async <T>(response: T) =>
  new Promise((resolve) => {
    resolve(response);
  });

export const mockErrorResponse = (errorMessage?: string) =>
  new Promise(() => {
    const error = {
      response: { data: { message: errorMessage ?? 'Something went wrong.' } },
    };
    throw error;
  });

export const mockErrorResponseCustom = async <T>(response: T) =>
  new Promise(() => {
    throw response;
  });

export const sleep = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};
