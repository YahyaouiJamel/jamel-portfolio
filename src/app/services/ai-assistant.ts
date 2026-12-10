import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AssistantResponse {
  success: boolean;
  answer: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiAssistantService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/assistant/chat';

  ask(question: string): Observable<AssistantResponse> {
    return this.http.post<AssistantResponse>(
      this.apiUrl,
      { question },
      { transferCache: false }
    );
  }

  askStream(question: string): Observable<string> {
    return new Observable<string>(subscriber => {
      const controller = new AbortController();

      async function run() {
        try {
          const response = await fetch('/api/assistant/chat/stream', {
            method: 'POST',
            credentials: 'same-origin',
            cache: 'no-store',
            redirect: 'error',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'text/event-stream'
            },
            body: JSON.stringify({ question }),
            signal: controller.signal
          });

          if (!response.ok) {
            throw { status: response.status };
          }

          if (
            !response.body ||
            !response.headers.get('content-type')
              ?.startsWith('text/event-stream')
          ) {
            throw new Error('Flux invalide.');
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder('utf-8', { fatal: true });

          let buffer = '';
          let total = 0;

          try {
            while (true) {
              const { done, value } = await reader.read();

              if (done) {
                throw new Error('Flux interrompu.');
              }

              buffer += decoder.decode(value, { stream: true });

              if (buffer.length > 65536) {
                throw new Error('Flux trop volumineux.');
              }

              let index: number;

              while ((index = buffer.indexOf('\n\n')) !== -1) {
                const line = buffer.slice(0, index);
                buffer = buffer.slice(index + 2);

                if (!line.startsWith('data: ')) continue;

                const event = JSON.parse(line.slice(6));

                if (
                  event.type === 'chunk' &&
                  typeof event.content === 'string'
                ) {
                  total += event.content.length;

                  if (total > 16000) {
                    throw new Error('Réponse trop longue.');
                  }

                  subscriber.next(event.content);
                }

                if (event.type === 'done') {
                  subscriber.complete();
                  return;
                }
              }
            }
          } finally {
            await reader.cancel().catch(() => {});
            reader.releaseLock();
          }

        } catch (error) {
          if (!controller.signal.aborted) {
            subscriber.error(error);
          }
        }
      }

      void run();

      return () => controller.abort();
    });
  }
}