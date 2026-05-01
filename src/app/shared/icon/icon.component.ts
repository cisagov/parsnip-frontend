import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <i
      [class]="'pi pi-' + name"
      [style.fontSize.px]="size"
      [style.color]="color"
      class="app-icon">
    </i>
  `,
  styles: [`
    .app-icon {
      display: inline-flex;
      vertical-align: middle;
      line-height: 1;
    }
  `]
})
export class IconComponent {
  /** icon name, e.g. <app-icon name="camera"> renders <i class="pi pi-camera"></i> */
  @Input({ required: true }) name!: string;

  /** icon color, e.g. <app-icon name="pencil" color="banana"> or <app-icon name="pencil" color="#ffe135" > */
  @Input() color = 'inherit';

  /** icon size in px, e.g. <app-icon name="trash" size=20 */
  @Input() size = 15;
}

// https://primereact.org/icons/