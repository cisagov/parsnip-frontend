import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { Enum } from '../../../../models/enum.model';
import { EnumService } from '../../../../services/enum.service';
import { EnumsExpandedViewComponent } from '../enums-expanded-view.component/enums-expanded-view.component';

@Component({
  selector: 'app-enums-detail',
  standalone: true,
  imports: [CommonModule, EnumsExpandedViewComponent],
  templateUrl: './enums-detail.component.html',
  styleUrls: ['./enums-detail.component.scss'],
})
export class EnumsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly enumService = inject(EnumService);

  readonly enum = signal<Enum | null>(null);
  readonly parserName = signal<string>('');
  readonly loading = signal(true);

  // we know this page is always for enums
  private readonly tab: 'enums' = 'enums';

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const state = history.state as { selectedParser?: string; activeTab?: string };

    if (state?.selectedParser) {
      this.parserName.set(state.selectedParser);
    }

    if (!idParam) {
      this.loading.set(false);
      return;
    }

    const enumId = Number(idParam);

    this.enumService.getEnum(enumId).subscribe({
      next: (e) => {
        this.enum.set(e);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading enum:', err);
        this.loading.set(false);
      },
    });
  }

  goBack() {
    this.router.navigate(['/components'], {
      state: {
        selectedParser: this.parserName(),
        activeTab: this.tab,
      },
    });
  }
}
