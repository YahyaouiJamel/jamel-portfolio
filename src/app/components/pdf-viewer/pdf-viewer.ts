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

import {
  PortfolioDocument
} from '../../models/document.model';

@Component({
  selector: 'app-pdf-viewer',
  imports: [],
  templateUrl: './pdf-viewer.html',
  styleUrl: './pdf-viewer.scss'
})
export class PdfViewer implements AfterViewInit, OnDestroy {

  readonly document = input.required<PortfolioDocument>();

  readonly closed = output<void>();

  readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('pdfCanvas');

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly currentPage = signal(1);
  readonly totalPages = signal(0);
  readonly zoom = signal(1.2);
  readonly rendering = signal(false);

  private pdf: pdfjsLib.PDFDocumentProxy | null = null;

  private loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

  private renderTask: pdfjsLib.RenderTask | null = null;

  private destroyed = false;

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

      await this.renderPage();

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

  async renderPage(): Promise<void> {

    if (
      !this.pdf ||
      this.rendering() ||
      this.destroyed
    ) return;

    this.rendering.set(true);

    try {

      const page = await this.pdf.getPage(
        this.currentPage()
      );

      if (this.destroyed) return;

      const viewport = page.getViewport({
        scale: this.zoom()
      });

      const canvas = this.canvas().nativeElement;

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      this.renderTask = page.render({
        canvas,
        viewport
      });

      await this.renderTask.promise;

    } catch {

      if (!this.destroyed) {
        this.error.set(true);
      }

    } finally {

      this.renderTask = null;

      if (!this.destroyed) {
        this.rendering.set(false);
      }

    }
  }

  previousPage(): void {

    if (
      this.currentPage() <= 1 ||
      this.rendering()
    ) return;

    this.currentPage.update(page => page - 1);

    void this.renderPage();
  }

  nextPage(): void {

    if (
      this.currentPage() >= this.totalPages() ||
      this.rendering()
    ) return;

    this.currentPage.update(page => page + 1);

    void this.renderPage();
  }

  zoomIn(): void {

    if (
      this.zoom() >= 2.5 ||
      this.rendering()
    ) return;

    this.zoom.update(
      value => Math.min(2.5, value + 0.2)
    );

    void this.renderPage();
  }

  zoomOut(): void {

    if (
      this.zoom() <= 0.6 ||
      this.rendering()
    ) return;

    this.zoom.update(
      value => Math.max(0.6, value - 0.2)
    );

    void this.renderPage();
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