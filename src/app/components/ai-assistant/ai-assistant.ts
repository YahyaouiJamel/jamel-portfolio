import {
  Component,
  inject,
  signal,
  DestroyRef,
  ElementRef,
  afterEveryRender
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AiAssistantService } from '../../services/ai-assistant';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './ai-assistant.html',
  styleUrl: './ai-assistant.scss'
})
export class AiAssistant {

  private readonly assistantService = inject(AiAssistantService);
  private readonly destroyRef = inject(DestroyRef);
private readonly host = inject(ElementRef<HTMLElement>);
private lastScrollState = '';

constructor() {
  afterEveryRender(() => {
    const state = JSON.stringify([
      this.isOpen(),
      this.messages(),
      this.loading(),
      this.error()
    ]);

    if (state === this.lastScrollState) {
      return;
    }

    this.lastScrollState = state;

    if (!this.isOpen()) {
      return;
    }

const chat = (this.host.nativeElement as HTMLElement)
  .querySelector<HTMLElement>('.chat-messages');

    if (chat) {
      chat.scrollTop = chat.scrollHeight;
    }
  });
}
  readonly isOpen = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');

  question = '';
  readonly suggestedQuestions = [
  { icon: '👤', label: 'Profil', question: 'Présentez le profil professionnel de Jamel.' },
  { icon: '💼', label: 'Expériences', question: 'Quelles sont ses expériences professionnelles ?' },
  { icon: '💻', label: 'Compétences', question: 'Quelles sont ses compétences techniques ?' },
  { icon: '🎓', label: 'Formations', question: 'Quels sont ses diplômes et formations ?' },
  { icon: '🏅', label: 'Certifications', question: 'Quelles certifications possède-t-il ?' },
  { icon: '🚀', label: 'Projets', question: 'Quels projets a-t-il réalisés ?' },
  { icon: '🌍', label: 'Langues', question: 'Quelles langues parle-t-il ?' },
  { icon: '📅', label: 'Disponibilité', question: 'Est-il disponible pour un emploi ?' }
];

selectQuestion(question: string): void {
  if (this.loading()) {
    return;
  }

  this.question = question;
  this.sendMessage();
}

  readonly messages = signal<ChatMessage[]>([
    {
      role: 'assistant',
    content: 'Bonjour ! Je suis l’assistant IA de Jamel Yahyaoui. Comment puis-je vous renseigner sur son parcours professionnel ?'
    }
  ]);

  toggleChat(): void {
    this.isOpen.update(value => !value);
  }

 sendMessage(): void {
  const question = this.question.trim();

  if (
    question.length < 3 ||
    question.length > 500 ||
    this.loading()
  ) {
    return;
  }

  this.error.set('');
  this.question = '';

  this.messages.update(messages => [
    ...messages,
    { role: 'user', content: question }
  ]);

  this.loading.set(true);

  let answer = '';
  const messageIndex = this.messages().length;

  this.assistantService.askStream(question)
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false))
    )
    .subscribe({
      next: chunk => {
        answer += chunk;

        this.messages.update(messages => {
          const updated = [...messages];

          updated[messageIndex] = {
            role: 'assistant',
            content: answer
          };

          return updated;
        });
      },

      error: err => {
        this.messages.update(messages =>
          messages.filter((_, index) => index !== messageIndex)
        );

        this.error.set(
          err?.status === 429
            ? 'Assistant occupé. Réessayez plus tard.'
            : err?.status === 401
              ? 'Session expirée ou accès révoqué.'
              : 'Assistant temporairement indisponible.'
        );
      }
    });
}
}