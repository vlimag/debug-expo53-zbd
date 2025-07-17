// Making sure typescript recognizes font files
declare module '*.otf' {
  const value: string;
  export default value;
}
