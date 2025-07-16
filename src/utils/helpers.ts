// File added with the goal to have a place to put helper
// functions that are not related to specific features / components
// in serve general JS utility functions

export const delay = (milliseconds: number) => {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
};
