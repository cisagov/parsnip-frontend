import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsFieldsBulkImportModalComponent } from './objects-field-bulk-import-modal.component';

describe('ObjectsFieldsBulkImportModalComponent', () => {
  let component: ObjectsFieldsBulkImportModalComponent;
  let fixture: ComponentFixture<ObjectsFieldsBulkImportModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsFieldsBulkImportModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsFieldsBulkImportModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
