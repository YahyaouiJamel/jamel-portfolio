
import {
  Component,
  ElementRef,
  viewChild,
  input,
  output,
  signal,
  AfterViewInit,
  OnDestroy,
  HostListener
} from '@angular/core';

import type * as pdfjsLib from 'pdfjs-dist';
import { PortfolioDocument } from '../../models/document.model';

@Component({
  selector: 'app-pdf-viewer',
  imports: [],
  templateUrl: './pdf-viewer.html',
  styleUrl: './pdf-viewer.scss'
})
export class PdfViewer implements AfterViewInit, OnDestroy {

  readonly document = input.required<PortfolioDocument>();
  readonly closed = output<void>();

  readonly pdfContent =
    viewChild.required<ElementRef<HTMLDivElement>>('pdfContent');

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly totalPages = signal(0);
  readonly zoom = signal(1);
  readonly autoFit = signal(true);
  readonly rendering = signal(false);

  private pdf: pdfjsLib.PDFDocumentProxy | null = null;
  private loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
  private renderTask: pdfjsLib.RenderTask | null = null;
  private destroyed = false;
  private pendingFit = false;

  async ngAfterViewInit(): Promise<void> {
    try {
      const pdfjs = await import('pdfjs-dist');

      if (this.destroyed) return;

      pdfjs.GlobalWorkerOptions.workerSrc =
        '/pdfjs/pdf.worker.min.mjs';

      this.loadingTask = pdfjs.getDocument({
        url: this.document().viewUrl,
        withCredentials: true
      });

      this.pdf = await this.loadingTask.promise;

      if (this.destroyed) return;

      this.totalPages.set(this.pdf.numPages);

      await this.renderPages();

    } catch {
      if (!this.destroyed) {
        this.error.set(true);
      }
    } finally {
      if (!this.destroyed) {
        this.loading.set(false);
      }
    }
  }

  async renderPages(): Promise<void> {

    if (!this.pdf || this.rendering() || this.destroyed) return;

    this.rendering.set(true);
    this.pendingFit = false;
    this.error.set(false);

    try {
      const container = this.pdfContent().nativeElement;
      const scrollTop = container.scrollTop;

      if (this.autoFit()) {
        let maxWidth = 0;

        for (let i = 1; i <= this.pdf.numPages; i++) {
          const page = await this.pdf.getPage(i);

          if (this.destroyed) return;

          const viewport = page.getViewport({ scale: 1 });
          maxWidth = Math.max(maxWidth, viewport.width);
        }

        const style = getComputedStyle(container);

        const availableWidth =
          container.clientWidth
          - parseFloat(style.paddingLeft)
          - parseFloat(style.paddingRight)
          - 4;

        this.zoom.set(
          Math.max(0.01, Math.min(2, availableWidth / maxWidth))
        );
      }

      container.replaceChildren();

      for (let i = 1; i <= this.pdf.numPages; i++) {

        const page = await this.pdf.getPage(i);

        if (this.destroyed) return;

        const viewport = page.getViewport({
          scale: this.zoom()
        });

        const canvas = container.ownerDocument.createElement('canvas');

        const pixelScale = Math.min(
          window.devicePixelRatio || 1,
          2,
          8192 / viewport.width,
          8192 / viewport.height,
          Math.sqrt(8000000 / (viewport.width * viewport.height))
        );

        canvas.width = Math.ceil(viewport.width * pixelScale);
        canvas.height = Math.ceil(viewport.height * pixelScale);

        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        canvas.style.display = 'block';
        canvas.style.margin = i === this.pdf.numPages ? '0 auto' : '0 auto 12px';
        canvas.style.background = '#ffffff';
        canvas.style.boxShadow = '0 8px 30px #0005';

        canvas.setAttribute('aria-label', `Page ${i}`);

        container.appendChild(canvas);

        this.renderTask = page.render({
          canvas,
          viewport,
          transform: [
            pixelScale, 0,
            0, pixelScale,
            0, 0
          ]
        });

        await this.renderTask.promise;
        this.renderTask = null;
      }

      container.scrollTop = scrollTop;

    } catch {
      if (!this.destroyed) {
        this.error.set(true);
      }
    } finally {
      this.renderTask = null;

      if (!this.destroyed) {
        this.rendering.set(false);

        if (this.pendingFit && this.autoFit() && !this.error()) {
          void this.renderPages();
        }
      }
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.autoFit() || !this.pdf || this.destroyed) return;

    if (this.rendering()) {
      this.pendingFit = true;
    } else {
      void this.renderPages();
    }
  }

  zoomIn(): void {
    if (this.zoom() >= 2 || this.rendering()) return;

    this.autoFit.set(false);
    this.zoom.update(value => Math.min(2, value * 1.2));

    void this.renderPages();
  }

  zoomOut(): void {
    if (this.zoom() <= 0.01 || this.rendering()) return;

    this.autoFit.set(false);
    this.zoom.update(value => Math.max(0.01, value / 1.2));

    void this.renderPages();
  }

  fitPage(): void {
    if (this.rendering()) return;

    this.autoFit.set(true);

    void this.renderPages();
  }

  close(): void {
    this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  ngOnDestroy(): void {
    this.destroyed = true;

    this.renderTask?.cancel();

    void this.loadingTask?.destroy().catch(() => {});
  }
}
