export type AppSessionData = {
  userId?: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpires?: number;
  persist?: boolean;
  sessionExpires?: number;
};
