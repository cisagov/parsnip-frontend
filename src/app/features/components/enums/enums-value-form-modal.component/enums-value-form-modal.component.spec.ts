import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsValueFormModalComponent } from './enums-value-form-modal.component';

describe('EnumsValueFormModalComponent', () => {
  let component: EnumsValueFormModalComponent;
  let fixture: ComponentFixture<EnumsValueFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsValueFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsValueFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
