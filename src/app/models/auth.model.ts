export interface LoginRequest {

    password: string;

}

export interface LoginResponse {

    success: boolean;

    authenticated: boolean;

    message: string;

}

export interface AuthStatus {

    authenticated: boolean;

}
export interface LogoutResponse {

    success: boolean;

    message: string;

}