import { Component } from '@angular/core';

@Component({
  selector: 'app-langues',
  imports: [],
  templateUrl: './langues.html',
  styleUrl: './langues.scss'
})
export class Langues {

  langues = [
    {
      id: 1,
      nom: 'Arabe',
      nomOriginal: 'العربية',
      drapeau: '🇹🇳',
      niveau: 'Langue maternelle',
      description: 'Langue maternelle.',
      statut: 'native'
    },
    {
      id: 2,
      nom: 'Français',
      nomOriginal: 'Français',
      drapeau: '🇫🇷',
      niveau: 'Intermédiaire',
      description: 'Niveau intermédiaire en français, en cours de perfectionnement.',
      statut: 'learning'
    },
    {
      id: 3,
      nom: 'Anglais',
      nomOriginal: 'English',
      drapeau: '🇬🇧',
      niveau: 'Notions de base',
      description: 'Connaissances de base en anglais.',
      statut: 'basic'
    }
  ];

}
