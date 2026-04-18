import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { ParserApiService } from '../../services/parser-api.service';
import { ConfigurationService } from '../../services/configuration.service';
import { ParserRef } from '../../models/parser.model';
import {
  ParserFormModalComponent,
  ParserFormResult,
} from '../../features/components/parsers/parser-form-modal.component/parser-form-modal.component';
import { ParserDeleteModalComponent } from '../../features/components/parsers/parser-delete-modal.component/parser-delete-modal.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { ToastService } from '../../services/toast.services';

@Component({
  selector: 'app-files',
  standalone: true,
  imports: [CommonModule, IconComponent, ParserFormModalComponent, ParserDeleteModalComponent],
  templateUrl: './files.component.html',
  styleUrls: ['./files.component.scss'],
})
export class FilesComponent implements OnInit {
  private readonly parserApi = inject(ParserApiService);
  private readonly configService = inject(ConfigurationService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly parsers = signal<ParserRef[]>([]);
  readonly loading = signal(false);
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingParser = signal<ParserRef | null>(null);
  readonly deletingParser = signal<ParserRef | null>(null);

  ngOnInit(): void {
    this.loadParsers();
  }

  loadParsers(): void {
    this.loading.set(true);

    this.parserApi.getParsers().subscribe({
      next: (parsers) => {
        this.parsers.set(parsers);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load parsers', err);
        this.loading.set(false);
      },
    });
  }

  onAddConfiguration(): void {
    this.editingParser.set(null);
    this.showFormModal.set(true);
  }

  onEdit(parser: ParserRef): void {
    this.router.navigate(['/parsers', parser.id]);
  }

  onSaveParser(data: ParserFormResult): void {
    const parser_name = data.parser_name?.trim();
    if (!parser_name) {
      console.error('parser_name is required');
      return;
    }

    const editing = this.editingParser();

    if (editing) {
      this.parserApi
        .updateParser(editing.id, {
          parser_name,
          configuration_id: data.configuration_id ?? null,
        })
        .subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.editingParser.set(null);
            this.loadParsers();
          },
          error: (err) => console.error('Failed to update parser', err),
        });
      return;
    }

    // Create flow — chain parser → configuration → scopes/port_tuples.
    this.parserApi
      .createParser({ parser_name, configuration_id: null })
      .pipe(
        switchMap(({ parser_id }) => {
          if (!data.configuration) {
            return of({ parser_id, configuration_id: null as number | null });
          }
          return this.configService
            .createAndLinkConfigurationForParser(parser_id, {
              entry_point: data.configuration.entry_point ?? '',
              uses_tcp: data.configuration.uses_tcp,
              uses_udp: data.configuration.uses_udp,
              uses_layer_2: data.configuration.uses_layer_2,
              ethernet_protocol_number:
                data.configuration.ethernet_protocol_number ?? null,
              version: '1.0',
            })
            .pipe(
              switchMap(({ configuration_id }) =>
                this.configService.getScopesForConfiguration(configuration_id).pipe(
                  switchMap((existingScopes) => {
                    const existingNames = new Set(existingScopes.map((s) => s.name));
                    const subresources$ = [];
                    for (const name of data.scopes ?? []) {
                      if (!existingNames.has(name)) {
                        subresources$.push(
                          this.configService.createAndLinkScope(configuration_id, { name }),
                        );
                      }
                    }
                    for (const pt of data.port_tuples ?? []) {
                      subresources$.push(
                        this.configService.createAndLinkPortTuple(configuration_id, {
                          number: pt.number,
                          tcp_or_udp: pt.tcp_or_udp,
                        }),
                      );
                    }
                    return subresources$.length > 0
                      ? forkJoin(subresources$).pipe(
                          tap({ error: (err) => console.error('sub-resource chain failed', err) }),
                          switchMap(() => of({ parser_id, configuration_id })),
                        )
                      : of({ parser_id, configuration_id });
                  }),
                ),
              ),
            );
        }),
      )
      .subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.loadParsers();
        },
        error: (err) => console.error('Failed to create parser', err),
      });
  }

  onCancelForm(): void {
    this.showFormModal.set(false);
    this.editingParser.set(null);
  }

  onDelete(parser: ParserRef): void {
    this.deletingParser.set(parser);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(_parserName?: number): void {
    const parser = this.deletingParser();
    if (!parser) return;

    this.parserApi.deleteParser(parser.id).subscribe({
      next: () => {
        this.showDeleteModal.set(false);
        this.deletingParser.set(null);
        this.loadParsers();
      },
      error: (err) => {
        console.error('Failed to delete parser', err);
        this.showDeleteModal.set(false);
        this.deletingParser.set(null);
      },
    });
  }

  onCancelDelete(): void {
    this.showDeleteModal.set(false);
    this.deletingParser.set(null);
  }

  onDownload(parser: ParserRef): void {
    this.parserApi.generateIL(parser.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parser.name}.pil`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Failed to generate PIL package:', err);
        const msg =
          err?.status === 404
            ? 'generate_il endpoint not available on the backend yet.'
            : 'Failed to generate PIL package.';
        this.toast.error(msg);
      },
    });
  }
}
