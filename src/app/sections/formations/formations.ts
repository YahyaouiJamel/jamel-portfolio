import { DocumentList } from '../../components/document-list/document-list';
import { Component } from '@angular/core';

@Component({
  selector: 'app-formations',
  imports: [DocumentList],
  templateUrl: './formations.html',
  styleUrl: './formations.scss'
})
export class Formations {

  diplomes = [
    {
      id: 1,
      niveau: 'Bac +5',
      titre: 'Mastère professionnel en informatique',
      specialite: 'Ingénierie du Web',
      etablissement: 'ISLAIB – Université de Jendouba',
      localisation: 'Béja, Tunisie',
      periode: '2018 – 2019',
      mention: 'Assez bien',
      icon: '🎓'
    },
    {
      id: 2,
      niveau: 'Bac +3',
      titre: 'Licence',
      specialite: 'Technologie du Multimédia et du Web',
      etablissement: 'ISLAIB – Université de Jendouba',
      localisation: 'Béja, Tunisie',
      periode: '2014 – 2017',
      mention: 'Assez bien',
      icon: '🎓'
    },
    {
      id: 3,
      niveau: 'Baccalauréat',
      titre: 'Baccalauréat',
      specialite: 'Sciences de l’informatique',
      etablissement: 'Lycée 2 Mars 1934',
      localisation: 'Tabarka, Tunisie',
      periode: 'Juin 2012',
      mention: '',
      icon: '📚'
    }
  ];

  formations = [
    {
      id: 1,
      titre: 'Formation en développement Web Full Stack',
      etablissement: 'ELIFE Béja',
      localisation: 'Béja, Tunisie',
      periode: 'Mai – Décembre 2022',
      description: 'Formation certifiante en développement web Full Stack.',
      projet: 'Développement en équipe d’une solution de gestion des voyages.',
      missions: [
        'Développement d’une application Desktop avec Java.',
        'Développement d’une application web avec la stack MEAN.',
        'Gestion des utilisateurs.'
      ],
      technologies: [
        'Java',
        'MySQL',
        'MongoDB',
        'Express.js',
        'AngularJS',
        'Node.js',
        'Git'
      ]
    },
    {
      id: 2,
      titre: 'Formation en développement Web Full Stack',
      etablissement: 'WeCode Land',
      localisation: 'Tunis, Tunisie',
      periode: 'À partir de septembre 2020',
      description: 'Formation professionnelle en développement web.',
      projet: '',
      missions: [],
      technologies: ['Développement Web', 'Full Stack']
    }
  ];

}