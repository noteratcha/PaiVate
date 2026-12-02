// Metro resolves static image imports to an asset id (a number).
declare module '*.png' {
  const assetId: number;
  export default assetId;
}
