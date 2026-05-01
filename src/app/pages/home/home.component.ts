import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  constructor(private router: Router) {}

  getStarted() {
    this.router.navigate(['/overview']);
  }

  viewFiles() {
    this.router.navigate(['/parsers']);
  }

  viewWalkthrough() {
    this.router.navigate(['/walkthrough']);
  }
}
