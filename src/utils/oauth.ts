export const fetchOauthUserEmail = async (accessToken) => {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const userInfo = await response.json();
    return userInfo.email;
  } catch (error) {
    console.error('Error fetching user profile:', error);
  }
};

export const extractAuthParams = ({ rawUrl }: { rawUrl: string }) => {
  const url = new URL(rawUrl);

  if (url.hostname !== 'zbd.gg' || !url.pathname.startsWith('/oauth-ios-callback')) {
    return null;
  }

  // hash = the segment just after /ios-callback/
  const [, , hash = ''] = url.pathname.split('/');

  const QRCodeZClient = url.searchParams.get('QRCodeZClient') ?? undefined;
  const oauth2Code = url.searchParams.get('oauth2Code') ?? undefined;
  const shouldRedirect = url.searchParams.get('shouldRedirect')?.toLowerCase() === 'true';

  return { hash, QRCodeZClient, oauth2Code, shouldRedirect };
};
