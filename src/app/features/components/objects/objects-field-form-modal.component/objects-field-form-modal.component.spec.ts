import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsFieldFormModalComponent } from './objects-field-form-modal.component';

describe('ObjectsFieldFormModalComponent', () => {
  let component: ObjectsFieldFormModalComponent;
  let fixture: ComponentFixture<ObjectsFieldFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsFieldFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsFieldFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
