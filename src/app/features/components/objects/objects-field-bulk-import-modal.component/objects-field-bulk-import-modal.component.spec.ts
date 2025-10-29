import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsFieldBulkImportModalComponent } from './objects-field-bulk-import-modal.component';

describe('ObjectsFieldBulkImportModalComponent', () => {
  let component: ObjectsFieldBulkImportModalComponent;
  let fixture: ComponentFixture<ObjectsFieldBulkImportModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsFieldBulkImportModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsFieldBulkImportModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
