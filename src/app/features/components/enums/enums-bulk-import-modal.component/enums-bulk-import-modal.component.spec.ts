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
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('enumSize', 8);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('imports enum values as numbers', () => {
    spyOn(component.save, 'emit');
    component.inputText = 'field_value, field_name, log_value\n1, ONE, One\n2, TWO, Two';

    component.parseInput();
    component.onImport();

    expect(component.validCount()).toBe(2);
    expect(component.save.emit).toHaveBeenCalledWith([
      {
        enum_value: 1,
        enum_value_name: 'ONE',
        enum_log_value: 'One',
        enum_value_note: null,
      },
      {
        enum_value: 2,
        enum_value_name: 'TWO',
        enum_log_value: 'Two',
        enum_value_note: null,
      },
    ]);
  });

  it('rejects duplicate enum values in the same import', () => {
    component.inputText = 'field_value, field_name, log_value\n1, ONE, One\n1, ALSO_ONE, Also One';

    component.parseInput();

    expect(component.invalidCount()).toBe(1);
    expect(component.parsedValues()[1].error).toContain('Duplicate enum_value 1');
  });

  it('rejects non-decimal enum values', () => {
    component.inputText = 'field_value, field_name, log_value\n0x01, ONE, One';

    component.parseInput();

    expect(component.invalidCount()).toBe(1);
    expect(component.parsedValues()[0].error).toContain('unsigned decimal integer');
  });
});
