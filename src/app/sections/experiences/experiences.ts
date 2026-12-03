import { DocumentList } from '../../components/document-list/document-list';
import { Component } from '@angular/core';

@Component({
  selector: 'app-experiences',
  imports: [DocumentList],
  templateUrl: './experiences.html',
  styleUrl: './experiences.scss'
})
export class Experiences {

  experiences = [
    {
      id: 1,
      poste: 'Développeur Web CMS (WordPress)',
      entreprise: 'RZprod',
      localisation: 'Tunisie',
      periode: '2024 – 2025',
      description: 'Agence spécialisée dans la création de contenu, les sites web, le branding et la production vidéo.',
      missions: [
        'Création du site web de la société avec WordPress.'
      ],
      technologies: ['WordPress', 'CMS', 'Développement Web']
    },
    {
      id: 2,
      poste: 'Responsable IT',
      entreprise: 'ISIE',
      localisation: 'Jendouba, Tunisie',
      periode: '2023 – 2024',
      description: 'Gestion des ressources et des systèmes informatiques.',
      missions: [
        'Gestion des infrastructures informatiques.',
        'Gestion des logiciels et des applications.',
        'Support technique aux utilisateurs.',
        'Sécurité informatique.'
      ],
      technologies: ['Gestion IT', 'Support technique', 'Sécurité informatique']
    },
    {
      id: 3,
      poste: 'Enseignant remplaçant en informatique',
      entreprise: 'Établissement scolaire étatique',
      localisation: 'Tunisie',
      periode: 'Février – Mars 2022',
      description: 'Enseignement de l’informatique.',
      missions: [
        'Enseignement de l’informatique aux élèves.'
      ],
      technologies: ['Informatique', 'Enseignement']
    },
    {
      id: 4,
      poste: 'Développeur Web & Photographe',
      entreprise: 'Freelance',
      localisation: 'Tunisie',
      periode: '',
      description: 'Activités indépendantes dans le domaine du numérique.',
      missions: [
        'Création de sites web.',
        'Photographie.'
      ],
      technologies: ['Développement Web', 'Photographie']
    }
  ];

  stages = [
    {
      id: 1,
      poste: 'Stage de fin d’études — Mastère professionnel',
      entreprise: 'ISLAIB',
      localisation: 'Béja, Tunisie',
      periode: 'Janvier – Juin 2019',
      description: 'Projet de fin d’études en Ingénierie du Web.',
      missions: [
        'Développement d’une application web de gestion des projets de fin d’études.'
      ],
      technologies: ['AngularJS', 'Spring Boot']
    },
    {
      id: 2,
      poste: 'Stage de fin d’études — Licence',
      entreprise: 'ISLAIB',
      localisation: 'Béja, Tunisie',
      periode: 'Mars – Juin 2017',
      description: 'Projet de développement mobile.',
      missions: [
        'Développement d’une application Android pour un réseau universitaire.',
        'Gestion des événements universitaires.'
      ],
      technologies: ['Android Studio', 'Android']
    },
    {
      id: 3,
      poste: 'Stage en développement web',
      entreprise: 'Tunisie Telecom',
      localisation: 'Tabarka, Tunisie',
      periode: 'Juin 2016',
      description: 'Stage en développement informatique.',
      missions: [
        'Développement d’une application web de gestion des stocks.'
      ],
      technologies: ['HTML', 'CSS', 'PHP']
    }
  ];

}