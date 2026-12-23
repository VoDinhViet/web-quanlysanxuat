import type { FileResource } from '@/lib/types/file.type';

export type CurrentSession = {
  userId: string;
};

export type AuthLoginResponse = {
  userId: string;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
};

export type AuthUserProfile = {
  id: string;
  userId: string;
  fullName: string | null;
  departmentId: string;
  username: string;
  email: string;
  avatar: FileResource | null;
  role: { code: string; name: string } | null;
  permissions: string[];
};
