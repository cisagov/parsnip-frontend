import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BitfieldsListComponent } from './bitfields-list.component';

describe('BitfieldsListComponent', () => {
  let component: BitfieldsListComponent;
  let fixture: ComponentFixture<BitfieldsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
