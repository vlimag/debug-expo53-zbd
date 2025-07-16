// __mocks__/reactotron-redux.js
export const reactotronRedux = () => ({
  createEnhancer: () => (createStore) => (reducer, initialState, enhancer) => {
    const store = createStore(reducer, initialState, enhancer);
    return store;
  },
  connect: jest.fn(),
});
