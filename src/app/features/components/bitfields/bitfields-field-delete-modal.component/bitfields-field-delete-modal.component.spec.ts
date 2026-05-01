import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsFieldDeleteModalComponent } from './bitfields-field-delete-modal.component';

describe('BitfieldsFieldDeleteModalComponent', () => {
  let component: BitfieldsFieldDeleteModalComponent;
  let fixture: ComponentFixture<BitfieldsFieldDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsFieldDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsFieldDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
