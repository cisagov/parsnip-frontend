import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsValueDeleteModalComponent } from './enums-value-delete-modal.component';

describe('EnumsValueDeleteModalComponent', () => {
  let component: EnumsValueDeleteModalComponent;
  let fixture: ComponentFixture<EnumsValueDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsValueDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsValueDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
