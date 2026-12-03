import { Component } from '@angular/core';

@Component({
  selector: 'app-projets',
  imports: [],
  templateUrl: './projets.html',
  styleUrl: './projets.scss'
})
export class Projets {

  filtreActif = 'Tous';

  filtres = [
    'Tous',
    'Professionnel',
    'Personnel',
    'Académique',
    'Formation'
  ];

  projets = [
    {
      id: 1,
      titre: 'Portfolio professionnel',
      periode: '2026',
      categorie: 'Personnel',
      icon: '💻',
      description: 'Création d’un portfolio professionnel responsive présentant mon parcours, mes compétences, mes certifications et mes projets.',
      technologies: ['Angular', 'TypeScript', 'HTML5', 'SCSS'],
      statut: 'En cours',
      github: '',
      demo: ''
    },
    {
      id: 2,
      titre: 'Site web RZprod',
      periode: '2024 – 2025',
      categorie: 'Professionnel',
      icon: '🌐',
      description: 'Création du site web de la société RZprod, spécialisée dans la création de contenu, le branding et la production vidéo.',
      technologies: ['WordPress', 'CMS'],
      statut: 'Réalisé',
      github: '',
      demo: ''
    },
    {
      id: 3,
      titre: 'Application de gestion des voyages',
      periode: '2022',
      categorie: 'Formation',
      icon: '✈️',
      description: 'Développement en équipe d’une solution web et Desktop de gestion des voyages dans le cadre de la formation ELIFE Béja.',
      technologies: [
        'Java',
        'MySQL',
        'MongoDB',
        'Express.js',
        'AngularJS',
        'Node.js',
        'Git'
      ],
      statut: 'Réalisé',
      github: '',
      demo: ''
    },
    {
      id: 4,
      titre: 'Gestion des projets de fin d’études',
      periode: '2019',
      categorie: 'Académique',
      icon: '🎓',
      description: 'Développement d’une application web de gestion des projets de fin d’études dans le cadre du mastère professionnel en Ingénierie du Web.',
      technologies: ['AngularJS', 'Spring Boot'],
      statut: 'Réalisé',
      github: '',
      demo: ''
    },
    {
      id: 5,
      titre: 'Réseau universitaire Android',
      periode: '2017',
      categorie: 'Académique',
      icon: '📱',
      description: 'Développement d’une application mobile Android destinée au réseau universitaire et à la gestion des événements.',
      technologies: ['Android', 'Android Studio'],
      statut: 'Réalisé',
      github: '',
      demo: ''
    },
    {
      id: 6,
      titre: 'Application de gestion des stocks',
      periode: '2016',
      categorie: 'Académique',
      icon: '📦',
      description: 'Développement d’une application web de gestion des stocks durant mon stage chez Tunisie Telecom à Tabarka.',
      technologies: ['HTML', 'CSS', 'PHP'],
      statut: 'Réalisé',
      github: '',
      demo: ''
    }
  ];

  changerFiltre(filtre: string) {

    this.filtreActif = filtre;

  }

  get projetsFiltres() {

    if (this.filtreActif === 'Tous') {

      return this.projets;

    }

    return this.projets.filter(
      projet => projet.categorie === this.filtreActif
    );

  }

}