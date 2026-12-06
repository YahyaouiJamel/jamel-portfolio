import { Routes } from '@angular/router';

import { Home } from './pages/home/home';

import { Login } from './pages/login/login';

import { authGuard } from './guards/auth-guard';

import { adminGuard } from './guards/admin-guard';


export const routes: Routes = [

    {
        path: '',
        component: Home,
        canActivate: [authGuard],
        title: 'Portfolio Professionnel'
    },

    {
        path: 'admin',
        loadComponent: () =>
            import('./pages/admin/admin')
                .then(m => m.Admin),

        canActivate: [adminGuard],

        title: 'Administration | Portfolio'
    },

    {
        path: 'login',
        component: Login,
        title: 'Connexion | Portfolio'
    },

    {
        path: '**',
        redirectTo: ''
    }

];