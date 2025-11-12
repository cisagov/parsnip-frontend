import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsDeleteModalComponent } from './bitfields-delete-modal.component';

describe('BitfieldsDeleteModalComponent', () => {
  let component: BitfieldsDeleteModalComponent;
  let fixture: ComponentFixture<BitfieldsDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
