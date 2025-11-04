import { Component, Input } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  IconDefinition,
  faArrowLeft,
  faCamera,
  faCheck,
  faCircleArrowLeft,
  faCirclePlus,
  faCopy,
  faDownload,
  faEllipsisVertical,
  faHome,
  faPen,
  faPencil,
  faPlus,
  faTimes,
  faTrash,
  faUpRightAndDownLeftFromCenter,
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [FontAwesomeModule],
  template: `
    <fa-icon
      [icon]="resolveIcon(name)"
      [style.color]="color"
      [style.fontSize.px]="size"
      class="app-icon">
    </fa-icon>
  `,
  styles: [`
    .app-icon {
      display: inline-flex;
      vertical-align: middle;
    }
  `]
})
export class IconComponent {
  /** pass the icon name, e.g. <app-icon name="camera"> */
  @Input({ required: true }) name!: string;

  /** pass size or/and color, e.g. <app-icon name="pencil" color="banana" > */
  /** pass size or/and color, e.g. <app-icon name="pencil" [size]="30" color="#ffe135" > */
  @Input() size = 14;
  @Input() color = 'currentColor';

  private iconMap: Record<string, IconDefinition> = {
    add: faCirclePlus,
    arrowLeft: faArrowLeft,
    back: faCircleArrowLeft,
    camera: faCamera,
    check: faCheck,
    copy: faCopy,
    download: faDownload,
    expand: faUpRightAndDownLeftFromCenter,
    home: faHome,
    more: faEllipsisVertical,
    pen: faPen,
    pencil: faPencil,
    plus: faPlus,
    times: faTimes,
    trash: faTrash,
  };

  resolveIcon(name: string): IconDefinition {
    const found = this.iconMap[name];
    if (!found) {
      console.warn(`<app-icon>: icon "${name}" not found in iconMap`);
    }
    return found ?? faTimes; // fallback icon
  }
}
