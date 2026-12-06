import { inject } from '@angular/core';

import {
    CanActivateFn,
    Router
} from '@angular/router';

import { map } from 'rxjs';

import { AuthService } from '../services/auth';


export const adminGuard: CanActivateFn = () => {

    const authService = inject(AuthService);

    const router = inject(Router);

    return authService.checkSession().pipe(

        map(response => {

            if (!response.authenticated) {

                return router.createUrlTree(['/login']);

            }

            if (response.role !== 'admin') {

                return router.createUrlTree(['/']);

            }

            return true;

        })

    );

};