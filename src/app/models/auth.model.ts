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

    role?: 'admin' | 'recruiter' | null;

}
export interface LogoutResponse {

    success: boolean;

    message: string;

}