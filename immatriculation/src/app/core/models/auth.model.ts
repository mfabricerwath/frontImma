export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface JwtPayload {
  sub: string;    // email
  role: string;
  email: string;
  iat: number;
  exp: number;
}