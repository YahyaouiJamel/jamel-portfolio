import { Component, input, signal } from '@angular/core';

import {
  PortfolioDocument
} from '../../models/document.model';

import { PdfViewer } from '../pdf-viewer/pdf-viewer';

@Component({
  selector: 'app-document-card',
  imports: [PdfViewer],
  templateUrl: './document-card.html',
  styleUrl: './document-card.scss'
})
export class DocumentCard {

  readonly document = input.required<PortfolioDocument>();

  readonly viewerOpen = signal(false);

  get title(): string {
    return this.document()
      .name
      .replace(/\.pdf$/i, '')
      .replace(/[_-]/g, ' ');
  }

  openViewer(): void {
    this.viewerOpen.set(true);
  }

  closeViewer(): void {
    this.viewerOpen.set(false);
  }
}