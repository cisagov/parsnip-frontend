import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { BitfieldService } from './bitfield.service';
import { ConfigurationService } from './configuration.service';
import { EnumService } from './enum.service';
import { ObjectService } from './object.service';
import { SwitchService } from './switch.service';
import { ConfigurationDto } from '../models/configuration.model';
import { EnumDto } from '../models/enum.model';
import { ObjectDto } from '../models/object.model';

/**
 * Pre-export sanity checks on a parser configuration. Returns the list of
 * human-readable warning strings — empty array means the parser passes.
 */
@Injectable({ providedIn: 'root' })
export class ValidationService {
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);

  getValidationMessages(parserId: number): Observable<string[]> {
    return forkJoin({
      parser: this.configService
        .getParserConfiguration(parserId)
        .pipe(catchError(() => of(null as ConfigurationDto | null))),
      enums: this.enumService.getEnumsForParser(parserId).pipe(catchError(() => of([] as EnumDto[]))),
      objects: this.objectService.getObjectsForParser(parserId).pipe(catchError(() => of([] as ObjectDto[]))),
    }).pipe(
      map(({ parser, enums, objects }) => {
        const messages: string[] = [];

        if (!parser?.entry_point) {
          messages.push('Parser has no entry point defined');
        }

        if (objects.length === 0) {
          messages.push('No objects defined, parser may not function correctly');
        }

        const emptyObjects = objects.filter(
          (obj) => !obj.object_field_ids || obj.object_field_ids.length === 0,
        );
        if (emptyObjects.length > 0) {
          messages.push(
            `${emptyObjects.length} object(s) have no fields defined: ${emptyObjects
              .map((o) => o.object_name)
              .join(', ')}`,
          );
        }

        const emptyEnums = enums.filter(
          (e) => !e.enum_value_ids || e.enum_value_ids.length === 0,
        );
        if (emptyEnums.length > 0) {
          messages.push(
            `${emptyEnums.length} enum(s) have no values defined: ${emptyEnums
              .map((e) => e.enum_name)
              .join(', ')}`,
          );
        }

        return messages;
      }),
    );
  }
}
