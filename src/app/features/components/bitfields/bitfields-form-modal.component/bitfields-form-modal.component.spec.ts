import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsFormModalComponent } from './bitfields-form-modal.component';

describe('BitfieldsFormModalComponent', () => {
  let component: BitfieldsFormModalComponent;
  let fixture: ComponentFixture<BitfieldsFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
