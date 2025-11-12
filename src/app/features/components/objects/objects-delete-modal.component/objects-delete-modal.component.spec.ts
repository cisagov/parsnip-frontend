import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsDeleteModalComponent } from './objects-delete-modal.component';

describe('ObjectsDeleteModalComponent', () => {
  let component: ObjectsDeleteModalComponent;
  let fixture: ComponentFixture<ObjectsDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
