import { Component } from '@angular/core';
import { Navbar } from '../../components/navbar/navbar';
import { Profile } from '../../sections/profile/profile';
import { Experiences } from '../../sections/experiences/experiences';
import { Formations } from '../../sections/formations/formations';
import { Certifications } from '../../sections/certifications/certifications';
import { Competences } from '../../sections/competences/competences';
import { Langues } from '../../sections/langues/langues';
import { Projets } from '../../sections/projets/projets';
import { Interets } from '../../sections/interets/interets';
import { Contact } from '../../sections/contact/contact';
import { Footer } from '../../components/footer/footer';
import { AiAssistant } from '../../components/ai-assistant/ai-assistant';
@Component({
  selector: 'app-home',
  imports: [
  Navbar,
  Profile,
  Experiences,
  Formations,
  Certifications,
  Competences,
  Langues,
  Projets,
  Interets,
  Contact,
  Footer,
  AiAssistant
],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

  nom = 'Jamel Yahyaoui';

  profession = 'Développeur Web & Informaticien';

  diplome = 'Mastère professionnel en informatique';

  specialite = 'Ingénierie du Web';

  localisation = 'Scionzier, Haute-Savoie, France';

  disponibilite = 'Disponible pour un emploi';

}