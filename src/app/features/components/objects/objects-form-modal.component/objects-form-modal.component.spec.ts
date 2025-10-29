import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsFormModalComponent } from './objects-form-modal.component';

describe('ObjectsFormModalComponent', () => {
  let component: ObjectsFormModalComponent;
  let fixture: ComponentFixture<ObjectsFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
