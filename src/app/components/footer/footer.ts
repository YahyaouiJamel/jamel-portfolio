import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {

  nom = 'Jamel Yahyaoui';

  profession = 'Développeur Web & Informaticien';

  annee = new Date().getFullYear();

  technologies = [
    'Angular',
    'TypeScript',
    'SCSS'
  ];

  retournerEnHaut(): void {

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

}