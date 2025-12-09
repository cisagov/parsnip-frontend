import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsDetailComponent } from './bitfields-detail.component';

describe('BitfieldsDetailComponent', () => {
  let component: BitfieldsDetailComponent;
  let fixture: ComponentFixture<BitfieldsDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
