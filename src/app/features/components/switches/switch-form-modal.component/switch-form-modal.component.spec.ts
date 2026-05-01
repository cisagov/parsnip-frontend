import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwitchFormModalComponent } from './switch-form-modal.component';

describe('SwitchFormModalComponent', () => {
  let component: SwitchFormModalComponent;
  let fixture: ComponentFixture<SwitchFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwitchFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwitchFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
