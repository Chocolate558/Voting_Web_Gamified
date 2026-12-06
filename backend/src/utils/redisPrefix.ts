export const sessionPrefix = (sid: string) =>
  `session:${sid}`;

export const refreshPrefix = (hash: string) =>
  `refresh:${hash}`;

export const usedRefreshPrefix = (hash: string) =>
  `used-refresh:${hash}`;