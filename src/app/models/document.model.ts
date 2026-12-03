export type DocumentCategory =
  | 'cv'
  | 'diplomes'
  | 'certifications'
  | 'formations'
  | 'stages'
  | 'experiences';

export interface PortfolioDocument {
  name: string;
  category: DocumentCategory;
  viewUrl: string;
  downloadUrl: string;
}

export interface DocumentsResponse {
  success: boolean;
  documents: PortfolioDocument[];
}