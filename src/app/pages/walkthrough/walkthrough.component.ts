import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-walkthrough',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './walkthrough.component.html',
  styleUrl: './walkthrough.component.scss'
})
export class WalkthroughComponent {}