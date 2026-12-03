import { DocumentList } from '../../components/document-list/document-list';
import { Component } from '@angular/core';

@Component({
  selector: 'app-certifications',
  imports: [DocumentList],
  templateUrl: './certifications.html',
  styleUrl: './certifications.scss'
})
export class Certifications {

  categories = [
    {
      id: 'microsoft',
      organisme: 'Microsoft',
      logo: 'Microsoft',
      couleur: '#00a4ef',
      certificats: [
        {
          id: 1,
          titre: 'MTA: HTML5 Application Development Fundamentals',
          date: '25 juin 2018',
          duree: '',
          competences: ['HTML5', 'Développement Web']
        },
        {
          id: 2,
          titre: 'MTA: Networking Fundamentals',
          date: '25 juin 2018',
          duree: '',
          competences: ['Réseaux informatiques']
        },
        {
          id: 3,
          titre: 'MTA: Database Administration Fundamentals',
          date: '19 juin 2018',
          duree: '',
          competences: ['Bases de données', 'SQL']
        }
      ]
    },
    {
      id: 'ibm',
      organisme: 'IBM',
      logo: 'IBM',
      couleur: '#4589ff',
      certificats: [
        {
          id: 4,
          titre: 'Business Intelligence Analyst Mastery Award for Students',
          date: '15 mai 2018',
          duree: '',
          competences: ['Business Intelligence', 'Data Analysis']
        }
      ]
    },
    {
      id: 'linkedin',
      organisme: 'LinkedIn Learning',
      logo: 'in',
      couleur: '#0a66c2',
      certificats: [
        {
          id: 5,
          titre: 'L’essentiel de React.js',
          date: '10 décembre 2021',
          duree: '2 h 27',
          competences: ['React.js', 'JavaScript']
        }
      ]
    },
    {
      id: 'udemy',
      organisme: 'Udemy',
      logo: 'Udemy',
      couleur: '#a435f0',
      certificats: [
        {
          id: 6,
          titre: 'HTML & CSS – Certification Course for Beginners',
          date: '21 novembre 2021',
          duree: '4 h',
          competences: ['HTML', 'CSS']
        },
        {
          id: 7,
          titre: 'Practical Web Development: 22 Courses in 1',
          date: '17 mars 2021',
          duree: '11 h 30',
          competences: ['Développement Web']
        },
        {
          id: 8,
          titre: 'HTML, JavaScript & Bootstrap',
          date: '17 mars 2021',
          duree: '6 h 30',
          competences: ['HTML', 'JavaScript', 'Bootstrap']
        },
        {
          id: 9,
          titre: 'HTML, CSS & JavaScript',
          date: '17 mars 2021',
          duree: '5 h 30',
          competences: ['HTML', 'CSS', 'JavaScript']
        },
        {
          id: 10,
          titre: 'Java Programming: Complete Beginner to Advanced',
          date: '17 mars 2021',
          duree: '3 h',
          competences: ['Java', 'Programmation']
        },
        {
          id: 11,
          titre: 'JavaScript & jQuery',
          date: '17 mars 2021',
          duree: '2 h 30',
          competences: ['JavaScript', 'jQuery']
        }
      ]
    },
    {
      id: 'autres-certifications',
      organisme: 'Autres certifications',
      logo: 'CERTIFICATIONS',
      couleur: '#38bdf8',
      certificats: [
        {
          id: 12,
          titre: 'Certificat de Qualification et de Compétences – TIC & TACT',
          date: '29 mai 2023',
          duree: '',
          competences: ['TIC', 'ESPRIT', 'Compétences numériques']
        },
        {
          id: 13,
          titre: 'Excel avancé – EFE-Tunisie Academy',
          date: '2023',
          duree: '',
          competences: ['Microsoft Excel', 'Bureautique']
        },
        {
          id: 14,
          titre: 'WeCode Digital Jobs – Web Development Level 1',
          date: '',
          duree: '',
          competences: ['Développement Web']
        },
        {
          id: 15,
          titre: 'WeCode Land – E-business and Android',
          date: '11 février 2017',
          duree: '',
          competences: ['E-business', 'Android']
        },
        {
          id: 16,
          titre: 'INJAZ Tunisia – Innovation Camp',
          date: '',
          duree: '',
          competences: ['Innovation', 'Entrepreneuriat']
        }
      ]
    }
  ];

  get totalCertifications(): number {

    return this.categories.reduce(
      (total, categorie) => total + categorie.certificats.length,
      0
    );

  }

}