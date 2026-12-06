import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';


export interface RecruiterAccess {

    id: string;
    label: string;
    accessHash: string;
    active: boolean;
    createdAt: string;
    expiresAt: string | null;
    allowedDocuments: string[];

}


export interface CreatedAccess {

    success: boolean;
    id: string;
    label: string;
    link: string;
    createdAt: string;
    expiresAt: string | null;

}


export interface PortfolioDocument {

    name: string;
    category: string;
    viewUrl: string;
    downloadUrl: string;

}


@Injectable({
    providedIn: 'root'
})

export class RecruiterAdminService {

    private readonly http = inject(HttpClient);

    private readonly apiUrl = '/api/admin/recruiters/links';
    recoverLink(accessHash: string) {

    return this.http.get<{
        success: boolean;
        link: string;
    }>(
        `${this.apiUrl}/${accessHash}/copy`,
        { transferCache: false }
    );

}


    // Récupérer les liens

    getLinks() {

        return this.http.get<{
            success: boolean;
            accesses: RecruiterAccess[];
        }>(this.apiUrl);

    }


    // Créer un lien

    createLink(label: string) {

        return this.http.post<CreatedAccess>(
            this.apiUrl,
            { label }
        );

    }


    // Révoquer un lien

    revokeLink(accessHash: string) {

        return this.http.delete<{
            success: boolean;
            message: string;
        }>(`${this.apiUrl}/${accessHash}`);

    }


    // Modifier les autorisations

    updatePermissions(
        accessHash: string,
        allowedDocuments: string[]
    ) {

        return this.http.put<{
            success: boolean;
            message: string;
        }>(
            `${this.apiUrl}/${accessHash}/permissions`,
            { allowedDocuments }
        );

    }


    // Récupérer les documents

    getDocuments(category: string) {

        return this.http.get<{
            success: boolean;
            documents: PortfolioDocument[];
        }>(`/api/documents/${encodeURIComponent(category)}`);

    }

}