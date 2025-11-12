import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsDeleteModalComponent } from './enums-delete-modal.component';

describe('EnumsDeleteModalComponent', () => {
  let component: EnumsDeleteModalComponent;
  let fixture: ComponentFixture<EnumsDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
