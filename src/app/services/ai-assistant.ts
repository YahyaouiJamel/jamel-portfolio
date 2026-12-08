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
}