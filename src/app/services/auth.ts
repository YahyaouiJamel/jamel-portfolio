import { Injectable, inject, signal } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable, tap, catchError, of } from 'rxjs';

import {
    LoginRequest,
    LoginResponse,
    AuthStatus,
    LogoutResponse
} from '../models/auth.model';


@Injectable({
    providedIn: 'root'
})

export class AuthService {

    private readonly http = inject(HttpClient);

    private readonly apiUrl = '/api/auth';

    private readonly authState = signal<boolean>(false);

    readonly isAuthenticated = this.authState.asReadonly();
    private readonly roleState =
    signal<'admin' | 'recruiter' | null>(null);

readonly role = this.roleState.asReadonly();


    // Connexion

    login(password: string): Observable<LoginResponse> {

        const credentials: LoginRequest = {
            password
        };

        return this.http.post<LoginResponse>(
            `${this.apiUrl}/login`,
            credentials
        ).pipe(

            tap(response => {

                this.authState.set(
                    response.authenticated === true
                );

            })

        );

    }


    // Vérification de la session

    checkSession(): Observable<AuthStatus> {

        return this.http.get<AuthStatus>(
            `${this.apiUrl}/status`,
    {
        transferCache: false
    }
        ).pipe(

            tap(response => {

                this.authState.set(
                    response.authenticated
                );
                this.roleState.set(
    response.authenticated ? response.role ?? null : null
);

            }),

            catchError(() => {

                this.authState.set(false);
this.roleState.set(null);
                return of({
                    authenticated: false
                });

            })

        );

    }
    // Déconnexion

logout(): Observable<LogoutResponse> {

    return this.http.post<LogoutResponse>(
        `${this.apiUrl}/logout`,
        {}
    ).pipe(

        tap(response => {

            if (response.success) {

                this.authState.set(false);
                this.roleState.set(null);

            }

        })

    );

}

}