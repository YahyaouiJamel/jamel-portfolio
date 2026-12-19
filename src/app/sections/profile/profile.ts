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
    'Titulaire d’un master professionnel en informatique, spécialité Ingénierie du Web, je possède un parcours associant développement web, gestion informatique et enseignement.',

    'Mon parcours professionnel et mes projets m’ont permis de développer des compétences dans la création de sites et d’applications web avec Angular, TypeScript, Node.js, Express.js et WordPress, ainsi que dans la gestion des infrastructures informatiques, la maintenance et le support technique.',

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
