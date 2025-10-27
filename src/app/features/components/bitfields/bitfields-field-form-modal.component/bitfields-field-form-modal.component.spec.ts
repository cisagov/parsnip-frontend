import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsFieldFormModalComponent } from './bitfields-field-form-modal.component';

describe('BitfieldsFieldFormModalComponent', () => {
  let component: BitfieldsFieldFormModalComponent;
  let fixture: ComponentFixture<BitfieldsFieldFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsFieldFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsFieldFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
