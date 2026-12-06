import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';

import {
    RecruiterAdminService,
    RecruiterAccess,
    PortfolioDocument
} from '../../services/recruiter-admin';


@Component({
    selector: 'app-admin',
    imports: [
        CommonModule,
        FormsModule,
        RouterLink
    ],
    templateUrl: './admin.html',
    styleUrl: './admin.scss'
})

export class Admin implements OnInit {

    private readonly service = inject(RecruiterAdminService);

    readonly links = signal<RecruiterAccess[]>([]);
    readonly documents = signal<PortfolioDocument[]>([]);

    readonly loading = signal(false);
    readonly busy = signal(false);

    readonly notification = signal('');
    readonly generatedLink = signal('');

    readonly selectedAccess = signal<RecruiterAccess | null>(null);
    readonly selectedDocuments = signal<string[]>([]);

    label = '';

    readonly categories = [
        'cv',
        'diplomes',
        'certifications',
        'formations',
        'stages',
        'experiences'
    ];


    ngOnInit(): void {

        this.loadLinks();
        this.loadDocuments();

    }


    loadLinks(): void {

        this.loading.set(true);

        this.service.getLinks().pipe(

            finalize(() => this.loading.set(false))

        ).subscribe({

            next: response => {
                this.links.set(response.accesses);
            },

            error: () => {
                this.notification.set(
                    'Impossible de récupérer les liens.'
                );
            }

        });

    }


    loadDocuments(): void {

        forkJoin(

            this.categories.map(category =>
                this.service.getDocuments(category)
            )

        ).subscribe({

            next: responses => {

                this.documents.set(
                    responses.flatMap(response => response.documents)
                );

            },

            error: () => {

                this.notification.set(
                    'Impossible de récupérer les documents.'
                );

            }

        });

    }


    createLink(): void {

        if (
            this.busy() ||
            this.label.trim().length < 2 ||
            this.label.trim().length > 150
        ) {
            return;
        }

        this.busy.set(true);
        this.notification.set('');
        this.generatedLink.set('');

        this.service.createLink(this.label.trim()).pipe(

            finalize(() => this.busy.set(false))

        ).subscribe({

            next: response => {

                this.generatedLink.set(
                    new URL(response.link, window.location.origin).href
                );

                this.label = '';

                this.notification.set(
                    'Lien permanent créé avec succès.'
                );

                this.loadLinks();

            },

            error: () => {

                this.notification.set(
                    'Impossible de créer le lien.'
                );

            }

        });

    }


    async copyLink(): Promise<void> {

        if (!this.generatedLink()) {
            return;
        }

        try {

            await navigator.clipboard.writeText(
                this.generatedLink()
            );

            this.notification.set('Lien copié.');

        } catch {

            this.notification.set(
                'Veuillez copier le lien manuellement.'
            );

        }

    }


    editPermissions(access: RecruiterAccess): void {

        this.selectedAccess.set(access);

        this.selectedDocuments.set([
            ...access.allowedDocuments
        ]);

    }


    documentKey(document: PortfolioDocument): string {

        return `${document.category}/${document.name}`;

    }


    toggleDocument(document: PortfolioDocument): void {

        const key = this.documentKey(document);

        this.selectedDocuments.update(current =>

            current.includes(key)

                ? current.filter(item => item !== key)

                : [...current, key]

        );

    }


    savePermissions(): void {

        const access = this.selectedAccess();

        if (!access || this.busy()) {
            return;
        }

        this.busy.set(true);

        this.service.updatePermissions(
            access.accessHash,
            this.selectedDocuments()
        ).pipe(

            finalize(() => this.busy.set(false))

        ).subscribe({

            next: () => {

                this.notification.set(
                    'Autorisations enregistrées.'
                );

                this.selectedAccess.set(null);

                this.loadLinks();

            },

            error: () => {

                this.notification.set(
                    'Modification impossible.'
                );

            }

        });

    }

recoverLink(access: RecruiterAccess): void {

    if (this.busy()) {
        return;
    }

    this.busy.set(true);
    this.generatedLink.set('');
    this.notification.set('');

    this.service.recoverLink(access.accessHash).pipe(

        finalize(() => this.busy.set(false))

    ).subscribe({

        next: response => {

            this.generatedLink.set(
                new URL(
                    response.link,
                    window.location.origin
                ).href
            );

            void this.copyLink();

        },

        error: error => {

            this.notification.set(
                error.status === 404
                    ? 'Ancien lien non récupérable. Veuillez le recréer.'
                    : 'Impossible de récupérer le lien.'
            );

        }

    });

}
    revokeLink(access: RecruiterAccess): void {

        if (this.busy()) {
            return;
        }

        if (!window.confirm(
            `Révoquer définitivement le lien de ${access.label} ?`
        )) {
            return;
        }

        this.busy.set(true);

        this.service.revokeLink(access.accessHash).pipe(

            finalize(() => this.busy.set(false))

        ).subscribe({

            next: () => {

                this.generatedLink.set('');
                this.selectedAccess.set(null);

                this.notification.set(
                    'Lien révoqué définitivement.'
                );

                this.loadLinks();

            },

            error: () => {

                this.notification.set(
                    'Révocation impossible.'
                );

            }

        });

    }

}