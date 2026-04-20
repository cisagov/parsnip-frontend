import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type EntityTab = 'config' | 'enums' | 'bitfields' | 'objects' | 'switches' | 'dependencies';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
})
export class OverviewComponent {
  readonly activeEntityTab = signal<EntityTab>('config');
}
