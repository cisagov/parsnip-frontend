import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ParserService } from '../../services/parser.service';
import { Parser } from '../../models/parser.model';

@Component({
  selector: 'app-add-parser-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-parser-dialog.component.html',
  styleUrls: ['./add-parser-dialog.component.scss']
})
export class AddParserDialogComponent {
  @Output() closeDialog = new EventEmitter<void>();
  @Output() parserAdded = new EventEmitter<void>();

  parserName = '';
  usesTcpIp = true;
  tcpPort = 'List of Units';
  usesUdp = false;
  udpPort = '';
  usesLayer2 = true;

  constructor(private parserService: ParserService) {}

  onCancel(): void {
    this.closeDialog.emit();
  }

  onConfirm(): void {
    if (!this.parserName.trim()) {
      return;
    }

    const newParser: Omit<Parser, 'id'> = {
      name: this.parserName.trim(),
      usesTcpIp: this.usesTcpIp,
      tcpPort: this.usesTcpIp ? this.tcpPort : undefined,
      usesUdp: this.usesUdp,
      udpPort: this.usesUdp ? this.udpPort : undefined,
      usesLayer2: this.usesLayer2,
      scopes: [
        { id: '', name: 'Default Scope', color: 'gray', isDefault: true }
      ],
      userTypes: []
    };

    this.parserService.addParser(newParser);
    this.parserAdded.emit();
    this.resetForm();
  }

  private resetForm(): void {
    this.parserName = '';
    this.usesTcpIp = true;
    this.tcpPort = 'List of Units';
    this.usesUdp = false;
    this.udpPort = '';
    this.usesLayer2 = true;
  }
} 