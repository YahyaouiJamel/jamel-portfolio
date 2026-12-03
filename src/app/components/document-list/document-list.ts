import {
  Component,
  inject,
  input,
  OnInit,
  signal,
  DestroyRef
} from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Documents } from '../../services/documents';

import {
  DocumentCategory,
  PortfolioDocument
} from '../../models/document.model';

import { DocumentCard } from '../document-card/document-card';

@Component({
  selector: 'app-document-list',
  imports: [DocumentCard],
  templateUrl: './document-list.html',
  styleUrl: './document-list.scss'
})
export class DocumentList implements OnInit {

  readonly category = input.required<DocumentCategory>();

  readonly title = input('Documents justificatifs');

  private readonly documentsService = inject(Documents);

  private readonly destroyRef = inject(DestroyRef);

  readonly documents = signal<PortfolioDocument[]>([]);

  readonly loading = signal(true);

  readonly error = signal(false);

  ngOnInit(): void {

    this.documentsService
      .getDocuments(this.category())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: documents => {
          this.documents.set(documents);
          this.loading.set(false);
        },

        error: () => {
          this.error.set(true);
          this.loading.set(false);
        }

      });
  }
}