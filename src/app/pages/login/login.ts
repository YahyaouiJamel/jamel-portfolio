import { Component, inject, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';

import { AuthService } from '../../services/auth';


@Component({
    selector: 'app-login',
    imports: [FormsModule],
    templateUrl: './login.html',
    styleUrl: './login.scss'
})

export class Login {

    private readonly authService = inject(AuthService);

    private readonly router = inject(Router);

    password = '';

    readonly showPassword = signal(false);

    readonly loading = signal(false);

    readonly errorMessage = signal('');


    togglePassword(): void {

        this.showPassword.update(value => !value);

    }


    login(): void {

        if (!this.password || this.loading()) {

            return;

        }

        this.errorMessage.set('');

        this.loading.set(true);

        this.authService.login(this.password).subscribe({

            next: response => {

                this.loading.set(false);

                this.password = '';

                if (response.authenticated) {

                    this.router.navigate(['/']);

                } else {

                    this.errorMessage.set(
                        'Connexion refusée.'
                    );

                }

            },

            error: error => {

                this.loading.set(false);

                this.password = '';

                switch (error.status) {

                    case 400:

                        this.errorMessage.set(
                            'Mot de passe invalide.'
                        );

                        break;

                    case 401:

                        this.errorMessage.set(
                            'Mot de passe incorrect.'
                        );

                        break;

                    case 429:

                        this.errorMessage.set(
                            'Trop de tentatives. Réessayez dans 15 minutes.'
                        );

                        break;

                    default:

                        this.errorMessage.set(
                            'Service indisponible. Veuillez réessayer.'
                        );

                }

            }

        });

    }

}