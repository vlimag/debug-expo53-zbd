import qs from 'query-string';

export const isValidUrl = (url) => {
  const pattern = new RegExp(
    '^(https?:\\/\\/)?' + // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
      '(\\#[-a-z\\d_]*)?$',
    'i'
  );
  return pattern.test(url);
};

export const isValidImageUrl = (url) => {
  if (isValidUrl(url)) {
    const imageRegex = /\.(png|jpe?g|gif)$/i;
    return imageRegex.test(url);
  }

  return false;
};

export const objectToQueryString = (params: Record<string, any>) => new URLSearchParams(params).toString();

export const getQueryParams = ({ url }: { url: string }): Record<string, any> => {
  const onlyParams = url.includes('?') ? url.split('?')[1] : '';
  return qs.parse(onlyParams);
};
