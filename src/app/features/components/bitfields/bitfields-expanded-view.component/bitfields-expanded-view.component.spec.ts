import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsExpandedViewComponent } from './bitfields-expanded-view.component';

describe('BitfieldsExpandedViewComponent', () => {
  let component: BitfieldsExpandedViewComponent;
  let fixture: ComponentFixture<BitfieldsExpandedViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsExpandedViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsExpandedViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
