import { NativeModules } from 'react-native';
import Reactotron from 'reactotron-react-native';
import { reactotronRedux } from 'reactotron-redux';
// import { QueryClientManager, reactotronReactQuery } from 'reactotron-react-query';

// import { queryClient } from './src/router/providers';

/* const queryClientManager = new QueryClientManager({
  queryClient,
}); */

let scriptHostname;
if (__DEV__) {
  const scriptURL = NativeModules.SourceCode.scriptURL;
  scriptHostname = (scriptURL || '').split('://')[1]?.split(':')[0];
}

const reactotron = Reactotron.configure({
  host: scriptHostname,
  /* onDisconnect: () => {
    queryClientManager.unsubscribe();
  }, */
})
  .useReactNative()
  .use(reactotronRedux())
  // .use(reactotronReactQuery(queryClientManager))
  ?.connect();

export default reactotron;
