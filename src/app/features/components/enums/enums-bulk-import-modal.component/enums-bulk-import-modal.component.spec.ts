import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsBulkImportModalComponent } from './enums-bulk-import-modal.component';

describe('EnumsBulkImportModalComponent', () => {
  let component: EnumsBulkImportModalComponent;
  let fixture: ComponentFixture<EnumsBulkImportModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsBulkImportModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsBulkImportModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
