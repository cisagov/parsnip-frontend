import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ParserService } from '../../services/parser.service';
import { Parser } from '../../models/parser.model';
import { AddParserDialogComponent } from '../add-parser-dialog/add-parser-dialog.component';

@Component({
  selector: 'app-parser-list',
  standalone: true,
  imports: [CommonModule, AddParserDialogComponent],
  templateUrl: './parser-list.component.html',
  styleUrls: ['./parser-list.component.scss']
})
export class ParserListComponent implements OnInit {
  parsers: Parser[] = [];
  showAddDialog = false;

  constructor(
    private parserService: ParserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.parserService.getParsers().subscribe(parsers => {
      this.parsers = parsers;
    });
  }

  openAddDialog(): void {
    this.showAddDialog = true;
  }

  closeAddDialog(): void {
    this.showAddDialog = false;
  }

  onParserAdded(): void {
    this.closeAddDialog();
  }

  editParser(parser: Parser): void {
    this.router.navigate(['/parser', parser.id]);
  }

  duplicateParser(parser: Parser): void {
    const duplicated = {
      ...parser,
      name: `${parser.name} Copy`,
      scopes: [...parser.scopes],
      userTypes: [...parser.userTypes]
    };
    delete (duplicated as any).id;
    this.parserService.addParser(duplicated);
  }

  deleteParser(parserId: string): void {
    if (confirm('Are you sure you want to delete this parser?')) {
      this.parserService.deleteParser(parserId);
    }
  }
} 