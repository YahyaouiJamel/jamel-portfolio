import { Component } from '@angular/core';
import { inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth';




@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})

export class Navbar {

private readonly authService = inject(AuthService);
readonly role = this.authService.role;
readonly logoutLoading = signal(false);

readonly logoutError = signal('');

logout(): void {

    if (this.logoutLoading()) {

        return;

    }

    this.logoutLoading.set(true);

    this.logoutError.set('');

    this.authService.logout().subscribe({

        next: response => {

            this.logoutLoading.set(false);

            if (response.success) {

             window.location.replace('/login');

            } else {

                this.logoutError.set(
                    'Déconnexion impossible.'
                );

            }

        },

        error: () => {

            this.logoutLoading.set(false);

            this.logoutError.set(
                'Erreur de déconnexion. Réessayez.'
            );

        }

    });

}
  menuOpen = false;

  menuItems = [
    {
      label: 'Accueil',
      link: '#accueil',
      children: []
    },
    {
      label: 'Profil',
      link: '#profil',
      children: []
    },
    {
      label: 'Expériences',
      link: '#experiences',
      children: [
        {
          label: 'Expériences professionnelles',
          link: '#experiences-professionnelles'
        },
        {
          label: 'Stages',
          link: '#stages'
        }
      ]
    },
    {
      label: 'Formations',
      link: '#formations',
      children: [
        {
          label: 'Diplômes universitaires',
          link: '#diplomes'
        },
        {
          label: 'Formations professionnelles',
          link: '#formations-professionnelles'
        }
      ]
    },
    {
      label: 'Certifications',
      link: '#certifications',
      children: [
        { label: 'Microsoft', link: '#microsoft' },
        { label: 'IBM', link: '#ibm' },
        { label: 'LinkedIn Learning', link: '#linkedin' },
        { label: 'Udemy', link: '#udemy' },
        { label: 'Autres certifications', link: '#autres-certifications' }
      ]
    },
    {
      label: 'Compétences',
      link: '#competences',
      children: []
    },
    {
      label: 'Langues',
      link: '#langues',
      children: []
    },
    {
      label: 'Projets',
      link: '#projets',
      children: []
    },
    {
  label: 'Centres d’intérêt',
  link: '#interets',
  children: []
},
    {
      label: 'Contact',
      link: '#contact',
      children: []
    }
  ];

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

}