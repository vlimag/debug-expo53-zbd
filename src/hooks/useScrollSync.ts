const useScrollSync = (scrollPairs, headerConfig) => {
  const sync = (event) => {
    const { y } = event.nativeEvent.contentOffset;
    const { heightCollapsed, heightExpanded } = headerConfig;
    const headerDiff = heightExpanded - heightCollapsed;
    scrollPairs.forEach(({ list, position }) => {
      const scrollPosition = position.value ?? 0;

      if (!(scrollPosition > headerDiff && y > headerDiff)) {
        list.current?.scrollToOffset({
          offset: Math.min(y, headerDiff),
          animated: false,
        });
      }
    });
  };

  return {
    sync,
  };
};

export default useScrollSync;
