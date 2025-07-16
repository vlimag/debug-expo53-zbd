// __mocks__/reactotron-react-native.ts
export default {
  configure: () => ({
    useReactNative: () => ({
      connect: () => {},
      use: () => {},
    }),
  }),
  reactotronRedux: () => {},
  useReactNative: () => ({
    connect: () => {},
    use: () => {},
  }),
  connect: () => {},
  use: () => {},
  log: () => {},
  logImportant: () => {},
  display: () => {},
};
