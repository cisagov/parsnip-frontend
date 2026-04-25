import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CompileStateService } from './compile-state.service';

@Component({
  selector: 'app-compile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './compile.component.html',
  styleUrls: ['./compile.component.scss'],
})
export class CompileComponent implements OnInit {
  readonly state = inject(CompileStateService);
  readonly dragging = signal(false);

  ngOnInit(): void {
    // Pre-load parser list so the parser-select tab feels instant.
    if (this.state.parsers().length === 0) {
      this.state.loadParsers();
    }
  }

  onDragOver(e: DragEvent): void { e.preventDefault(); this.dragging.set(true); }
  onDragLeave(e: DragEvent): void { e.preventDefault(); this.dragging.set(false); }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragging.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.state.handleFile(file);
  }

  onFilePicked(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.state.handleFile(file);
    input.value = '';
  }
}