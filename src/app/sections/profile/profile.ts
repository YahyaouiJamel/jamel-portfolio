import { DocumentList } from '../../components/document-list/document-list';
import { Component } from '@angular/core';

@Component({
  selector: 'app-profile',
  imports: [DocumentList],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class Profile {

  titre = 'À propos de moi';

  description = [
    'Titulaire d’un mastère professionnel en informatique, spécialité Ingénierie du Web, je possède un parcours associant développement web, gestion informatique et enseignement.',

    'Mes expériences professionnelles m’ont permis de travailler dans la création de sites web avec WordPress, la gestion des infrastructures informatiques, le support technique et le développement d’applications.',

    'Installé en Haute-Savoie, je souhaite mettre mes compétences au service d’une entreprise et continuer à développer mon expertise dans les technologies web modernes.'
  ];

  domaines = [
    {
      id: 1,
      icon: '💻',
      titre: 'Développement Web',
      description: 'Conception et développement de sites et applications web.',
      technologies: ['HTML', 'CSS', 'JavaScript', 'Angular']
    },
    {
      id: 2,
      icon: '🌐',
      titre: 'CMS & WordPress',
      description: 'Création de sites web professionnels avec WordPress.',
      technologies: ['WordPress', 'CMS']
    },
    {
      id: 3,
      icon: '🖥️',
      titre: 'Gestion informatique',
      description: 'Gestion des infrastructures, support technique et sécurité informatique.',
      technologies: ['Gestion IT', 'Support', 'Sécurité']
    },
    {
      id: 4,
      icon: '🎓',
      titre: 'Formation & Enseignement',
      description: 'Enseignement de l’informatique et apprentissage continu.',
      technologies: ['Informatique', 'Formation']
    }
  ];

}