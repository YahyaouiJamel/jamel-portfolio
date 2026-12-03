import { Component } from '@angular/core';

@Component({
  selector: 'app-interets',
  imports: [],
  templateUrl: './interets.html',
  styleUrl: './interets.scss'
})
export class Interets {

  interets = [
    {
      id: 1,
      titre: 'Photographie',
      icon: '📷',
      description: 'Photographie, création de contenu visuel et découverte de nouveaux paysages.',
      tags: ['Créativité', 'Photographie']
    },
    {
      id: 2,
      titre: 'Plongée sous-marine',
      icon: '🤿',
      description: 'Découverte et exploration du monde sous-marin.',
      tags: ['Exploration', 'Nature']
    },
    {
      id: 3,
      titre: 'Jeux vidéo',
      icon: '🎮',
      description: 'Découverte des univers vidéoludiques et des innovations numériques.',
      tags: ['Gaming', 'Technologie']
    },
    {
      id: 4,
      titre: 'Nouvelles technologies',
      icon: '🚀',
      description: 'Veille technologique, intelligence artificielle et découverte des nouvelles solutions informatiques.',
      tags: ['Innovation', 'IA', 'Informatique']
    }
  ];

}