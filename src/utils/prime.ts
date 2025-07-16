export const getPrimeUrl = ({ userId }: { userId: string }) => {
  return `https://surveys.primesurveys.com/?app=OczFfhAKF4&uuid=${userId}`;
};
