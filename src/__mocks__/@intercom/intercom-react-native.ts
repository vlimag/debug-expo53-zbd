export default {
  presentSpace: jest.fn(),
  addEventListener: jest.fn(),
  setLauncherVisibility: jest.fn(),
  loginUserWithUserAttributes: jest.fn(),
  updateUser: jest.fn(),
};

export const Visibility = {
  VISIBLE: 'VISIBLE',
};

export const Space = {
  messages: 'messages',
  helpCenter: 'helpCenter',
};

export const IntercomEvents = {
  IntercomUnreadCountDidChange: 'IntercomUnreadCountDidChange',
};
