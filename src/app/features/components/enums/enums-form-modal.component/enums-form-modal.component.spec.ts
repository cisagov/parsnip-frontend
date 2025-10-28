import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsFormModalComponent } from './enums-form-modal.component';

describe('EnumsFormModalComponent', () => {
  let component: EnumsFormModalComponent;
  let fixture: ComponentFixture<EnumsFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
