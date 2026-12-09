export interface AuthUser {
  id: number | string;
  name: string;
  email?: string;
}

export interface SharedProps extends Record<string, unknown> {
  name?: string;
  status?: string | null;
  auth?: AuthUser | null;
}
