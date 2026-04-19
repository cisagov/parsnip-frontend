import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { concat, forkJoin, Observable, of } from 'rxjs';
import { catchError, map, switchMap, tap, toArray } from 'rxjs/operators';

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
  selector: 'app-parsers',
  standalone: true,
  imports: [CommonModule, IconComponent, ParserFormModalComponent, ParserDeleteModalComponent],
  templateUrl: './parsers.component.html',
  styleUrls: ['./parsers.component.scss'],
})
export class ParsersComponent implements OnInit {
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

    // Track IDs of every successfully-created resource so we can compensate
    // on mid-chain failure. Parser creation is a 4-step client-side flow —
    // without this, a partial failure leaves a zombie parser + configuration.
    const created: {
      parser_id?: number;
      configuration_id?: number;
      scope_ids: number[];
      port_tuple_ids: number[];
    } = { scope_ids: [], port_tuple_ids: [] };

    this.parserApi
      .createParser({ parser_name, configuration_id: null })
      .pipe(
        tap(({ parser_id }) => (created.parser_id = parser_id)),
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
              tap(({ configuration_id }) => (created.configuration_id = configuration_id)),
              switchMap(({ configuration_id }) =>
                this.configService.getScopesForConfiguration(configuration_id).pipe(
                  switchMap((existingScopes) => {
                    const existingNames = new Set(existingScopes.map((s) => s.name));
                    const ops: Observable<unknown>[] = [];
                    for (const name of data.scopes ?? []) {
                      if (!existingNames.has(name)) {
                        ops.push(
                          this.configService.createAndLinkScope(configuration_id, { name }).pipe(
                            tap((res) => created.scope_ids.push(res.scope_id)),
                          ),
                        );
                      }
                    }
                    for (const pt of data.port_tuples ?? []) {
                      ops.push(
                        this.configService.createAndLinkPortTuple(configuration_id, {
                          number: pt.number,
                          tcp_or_udp: pt.tcp_or_udp,
                        }).pipe(
                          tap((res) => created.port_tuple_ids.push(res.port_tuple_id)),
                        ),
                      );
                    }
                    // Serialize so tap() sees each result before the next
                    // request fires; forkJoin would race and lose IDs under
                    // a mid-stream error.
                    return ops.length > 0
                      ? concat(...ops).pipe(
                          toArray(),
                          map(() => ({ parser_id, configuration_id })),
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
          this.toast.success(`Created parser '${parser_name}'`);
        },
        error: (err) => {
          console.error('Failed to create parser', err);
          this.rollbackParserCreation(created).subscribe({
            next: () => {
              this.toast.error(
                "Parser creation failed; partial state rolled back. Check the name and retry.",
              );
              this.loadParsers();
            },
            error: (rollbackErr) => {
              console.error('Rollback failed', rollbackErr);
              this.toast.error(
                "Parser creation failed and automatic rollback was incomplete. Check the Parsers list for stray entries.",
              );
              this.loadParsers();
            },
          });
        },
      });
  }

  /**
   * Delete any resources that were successfully created during a failed
   * onSaveParser() chain. Order matches ownership: port tuples + scopes are
   * unlinked/deleted first so the parent parser/configuration can be removed
   * cleanly via cascade. Each step absorbs its own error so a single 404
   * (resource already gone) doesn't abort the rest.
   */
  private rollbackParserCreation(created: {
    parser_id?: number;
    configuration_id?: number;
    scope_ids: number[];
    port_tuple_ids: number[];
  }): Observable<unknown> {
    const ops: Observable<unknown>[] = [];

    if (created.configuration_id != null) {
      for (const ptId of created.port_tuple_ids) {
        ops.push(
          this.configService
            .unlinkPortTuple(created.configuration_id, ptId)
            .pipe(catchError(() => of(null))),
        );
        ops.push(
          this.configService.deletePortTuple(ptId).pipe(catchError(() => of(null))),
        );
      }
    }

    for (const scopeId of created.scope_ids) {
      ops.push(this.configService.deleteScope(scopeId).pipe(catchError(() => of(null))));
    }

    if (created.parser_id != null) {
      // Parser delete cascades the configuration + remaining associations.
      ops.push(
        this.parserApi.deleteParser(created.parser_id).pipe(catchError(() => of(null))),
      );
    }

    return ops.length > 0 ? concat(...ops).pipe(toArray()) : of(null);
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
