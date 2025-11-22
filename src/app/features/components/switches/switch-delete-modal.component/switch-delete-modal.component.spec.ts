import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwitchDeleteModalComponent } from './switch-delete-modal.component';

describe('SwitchDeleteModalComponent', () => {
  let component: SwitchDeleteModalComponent;
  let fixture: ComponentFixture<SwitchDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwitchDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwitchDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
