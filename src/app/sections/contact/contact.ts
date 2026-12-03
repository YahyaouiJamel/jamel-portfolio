import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact {

  email = 'jamelyahyaoui2017@gmail.com';
  localisation = 'Scionzier, Haute-Savoie, France';

  linkedin = '';
  github = '';

  contact = {
    nom: '',
    email: '',
    sujet: '',
    message: ''
  };

  notification = '';

  preparerMessage(): void {

    const sujet = encodeURIComponent(this.contact.sujet);

    const contenu = encodeURIComponent(
      `Nom : ${this.contact.nom}\n` +
      `Email : ${this.contact.email}\n\n` +
      `${this.contact.message}`
    );

    window.location.href =
      `mailto:${this.email}?subject=${sujet}&body=${contenu}`;

    this.notification =
      'Votre message est préparé. Finalisez son envoi dans votre application de messagerie.';

  }

}