import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ParserService } from '../../services/parser.service';
import { Parser, Scope, UserType } from '../../models/parser.model';
import { AddScopeDialogComponent } from '../add-scope-dialog/add-scope-dialog.component';

@Component({
  selector: 'app-parser-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, AddScopeDialogComponent],
  templateUrl: './parser-detail.component.html',
  styleUrls: ['./parser-detail.component.scss']
})
export class ParserDetailComponent implements OnInit {
  parser: Parser | null = null;
  showAddScopeDialog = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private parserService: ParserService
  ) {}

  ngOnInit(): void {
    const parserId = this.route.snapshot.paramMap.get('id');
    if (parserId) {
      this.parserService.getParser(parserId).subscribe(parser => {
        this.parser = parser || null;
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/parsers']);
  }

  updateParser(): void {
    if (this.parser) {
      this.parserService.updateParser(this.parser.id, this.parser);
    }
  }

  openAddScopeDialog(): void {
    this.showAddScopeDialog = true;
  }

  closeAddScopeDialog(): void {
    this.showAddScopeDialog = false;
  }

  onScopeAdded(): void {
    this.closeAddScopeDialog();
  }

  removeScope(scopeId: string): void {
    if (this.parser && !this.parser.scopes.find(s => s.id === scopeId)?.isDefault) {
      this.parserService.removeScope(this.parser.id, scopeId);
    }
  }

  getScopeColorClass(color: string): string {
    return color.toLowerCase();
  }

  isDefaultScope(scope: Scope): boolean {
    return scope.isDefault;
  }
} 