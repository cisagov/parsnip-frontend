import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CompileStateService } from './compile-state.service';

@Component({
  selector: 'app-compile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './compile.component.html',
  styleUrls: ['./compile.component.scss'],
})
export class CompileComponent {
  readonly state = inject(CompileStateService);

  // Drag-hover state is view-only — no reason to outlive the component.
  readonly dragging = signal(false);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.state.handleFile(file);
  }

  onFilePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.state.handleFile(file);
    input.value = '';
  }
}
