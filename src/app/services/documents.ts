import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
  DocumentCategory,
  PortfolioDocument,
  DocumentsResponse
} from '../models/document.model';

@Injectable({
  providedIn: 'root'
})
export class Documents {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/documents';

  getDocuments(
    category: DocumentCategory
  ): Observable<PortfolioDocument[]> {

    return this.http
      .get<DocumentsResponse>(
        `${this.apiUrl}/${category}`
      )
      .pipe(
        map(response => response.documents)
      );
  }
}