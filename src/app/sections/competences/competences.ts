import { Component } from '@angular/core';

@Component({
  selector: 'app-competences',
  imports: [],
  templateUrl: './competences.html',
  styleUrl: './competences.scss'
})
export class Competences {

  categories = [
    {
      id: 1,
      titre: 'Développement Frontend',
      icon: '🎨',
      description: 'Création d’interfaces web modernes et responsives.',
      technologies: [
        'HTML5',
        'CSS3',
        'SCSS',
        'JavaScript',
        'TypeScript',
        'Angular',
        'AngularJS',
        'Bootstrap',
        'React.js',
        'jQuery'
      ]
    },
    {
      id: 2,
      titre: 'Développement Backend',
      icon: '⚙️',
      description: 'Développement de la logique applicative côté serveur.',
      technologies: [
        'PHP',
        'Symfony',
        'Java',
        'Spring Boot',
        'Node.js',
        'Express.js'
      ]
    },
    {
      id: 3,
      titre: 'Bases de données',
      icon: '🗄️',
      description: 'Conception et gestion de bases de données.',
      technologies: [
        'MySQL',
        'MongoDB',
        'Oracle',
        'SQL Server'
      ]
    },
    {
      id: 4,
      titre: 'CMS & WordPress',
      icon: '🌐',
      description: 'Création et gestion de sites web avec un CMS.',
      technologies: [
        'WordPress',
        'CMS'
      ]
    },
    {
      id: 5,
      titre: 'Développement mobile',
      icon: '📱',
      description: 'Développement d’applications mobiles Android.',
      technologies: [
        'Android',
        'Android Studio'
      ]
    },
    {
      id: 6,
      titre: 'Programmation & Conception',
      icon: '💻',
      description: 'Programmation et modélisation informatique.',
      technologies: [
        'C++',
        'C#',
        'UML',
        'XML'
      ]
    },
    {
      id: 7,
      titre: 'Outils de développement',
      icon: '🛠️',
      description: 'Outils de développement et de gestion du code source.',
      technologies: [
        'Git',
        'GitHub',
        'Visual Studio Code'
      ]
    },
    {
      id: 8,
      titre: 'Gestion informatique',
      icon: '🖥️',
      description: 'Gestion et support des ressources informatiques.',
      technologies: [
        'Support technique',
        'Maintenance informatique',
        'Réseaux informatiques',
        'Sécurité informatique',
        'Gestion des infrastructures'
      ]
    },
    {
      id: 9,
      titre: 'Systèmes d’exploitation',
      icon: '🐧',
      description: 'Utilisation des environnements informatiques.',
      technologies: [
        'Windows',
        'Linux'
      ]
    },
    {
      id: 10,
      titre: 'Bureautique & Business Intelligence',
      icon: '📊',
      description: 'Outils bureautiques et analyse de données.',
      technologies: [
        'Microsoft Excel',
        'Business Intelligence'
      ]
    }
  ];

  apprentissages = [
    {
      nom: 'Angular',
      niveau: 'En cours de perfectionnement'
    },
    {
      nom: 'TypeScript',
      niveau: 'En cours de pratique'
    },
    {
      nom: 'Node.js',
      niveau: 'En cours d’apprentissage'
    },
    {
      nom: 'SCSS',
      niveau: 'En cours de pratique'
    }
  ];

}