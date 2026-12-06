import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact {

  private http = inject(HttpClient);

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

  notification = signal('');
  envoiEnCours = signal(false);

 envoyerMessage(form: NgForm): void {

    if (this.envoiEnCours()) {
      return;
    }

    this.envoiEnCours.set(true);
    this.notification.set('');

    this.http.post<{ success: boolean; message: string }>(
      '/api/contact',
      this.contact
    )
    .pipe(
      finalize(() => this.envoiEnCours.set(false))
    )
    .subscribe({

      next: (response) => {

        this.notification.set(response.message);

if (response.success) {
  form.resetForm({
    nom: '',
    email: '',
    sujet: '',
    message: ''
  });
}

      },

      error: (error) => {

        this.notification.set(
          error.error?.message ||
          "Impossible d'envoyer le message. Réessayez plus tard."
        );

      }

    });

  }

}