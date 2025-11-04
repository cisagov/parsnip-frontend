import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { ParserContextService } from '../../services/parser-context.service';

@Component({
  selector: 'app-export',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './export.component.html',
  styleUrls: ['./export.component.scss'],
})
export class ExportComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);

  readonly allParsers = this.configService.configurations;
  readonly exporting = signal(false);
  readonly enumCount = signal(0);
  readonly bitfieldCount = signal(0);
  readonly objectCount = signal(0);

  selectedParser: string = '';

  ngOnInit() {
    this.configService.getConfigurations().subscribe(() => {
      const contextParser = this.parserContext.getParserName();
      const parserExists = this.allParsers().some(
        (p) => p.parser_name === contextParser
      );

      if (contextParser && parserExists) {
        this.selectedParser = contextParser;
        this.onParserChange();
      } else if (contextParser && !parserExists) {
        this.parserContext.setParserName('');
      }
    });
  }

  onParserChange() {
    if (!this.selectedParser) {
      this.enumCount.set(0);
      this.bitfieldCount.set(0);
      this.objectCount.set(0);
      return;
    }

    this.parserContext.setParserName(this.selectedParser);

    this.enumService.getEnums(this.selectedParser).subscribe((enums) => {
      this.enumCount.set(enums.length);
    });

    this.bitfieldService.getBitfields(this.selectedParser).subscribe((bfs) => {
      this.bitfieldCount.set(bfs.length);
    });

    this.objectService.getObjects(this.selectedParser).subscribe((objs) => {
      this.objectCount.set(objs.length);
    });
  }

  exportConfiguration() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.configService.downloadConfiguration(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_configuration.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting configuration:', err);
        alert('Failed to export configuration. Please try again.');
        this.exporting.set(false);
      },
    });
  }

  exportEnums() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.enumService.downloadEnums(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_enums.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting enums:', err);
        alert('Failed to export enums. Please try again.');
        this.exporting.set(false);
      },
    });
  }

  exportBitfields() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.bitfieldService.downloadBitfields(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_bitfields.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting bitfields:', err);
        alert('Failed to export bitfields. Please try again.');
        this.exporting.set(false);
      },
    });
  }

  exportObjects() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.objectService.downloadObjects(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_objects.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting objects:', err);
        alert('Failed to export objects. Please try again.');
        this.exporting.set(false);
      },
    });
  }

  exportAll() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.exportConfiguration();
    setTimeout(() => this.exportEnums(), 500);
    setTimeout(() => this.exportBitfields(), 1000);
    setTimeout(() => this.exportObjects(), 1500);
    setTimeout(() => this.exporting.set(false), 2000);
  }

  private downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
