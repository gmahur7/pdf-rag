export interface IUser {
  email:string;
  password:string;
  id:string;
  firstName:string;
  lastName:string;
}

export interface IUserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName?: string;
}

export interface ILogin {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface ILoginPayload {
  email:string;
  password:string;
}

export interface IRegisterPayload {
  email:string;
  password:string;
  firstName: string;
  lastName: string;
}

export interface IMe {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface RegisterBody {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RefreshBody {
  refreshToken: string;
}

export interface LoginResponse {
  user: IUserSummary;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
}

export type MeResponse = IUserSummary;
