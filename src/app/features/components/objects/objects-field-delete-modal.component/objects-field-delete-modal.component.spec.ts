import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsFieldDeleteModalComponent } from './objects-field-delete-modal.component';

describe('ObjectsFieldDeleteModalComponent', () => {
  let component: ObjectsFieldDeleteModalComponent;
  let fixture: ComponentFixture<ObjectsFieldDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsFieldDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsFieldDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
