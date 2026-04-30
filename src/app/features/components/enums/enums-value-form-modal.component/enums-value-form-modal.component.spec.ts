import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsValueFormModalComponent } from './enums-value-form-modal.component';

describe('EnumsValueFormModalComponent', () => {
  let component: EnumsValueFormModalComponent;
  let fixture: ComponentFixture<EnumsValueFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsValueFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsValueFormModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('enumId', 1);
    fixture.componentRef.setInput('enumSize', 8);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits enum_value as a number', () => {
    spyOn(component.save, 'emit');
    component.formData = {
      enum_value: '255',
      enum_value_name: 'MAX',
      enum_log_value: 'Maximum',
      enum_value_note: '',
    };

    component.onSubmit();

    expect(component.save.emit).toHaveBeenCalledWith({
      enum_value: 255,
      enum_value_name: 'MAX',
      enum_log_value: 'Maximum',
      enum_value_note: '',
    });
  });

  it('does not emit hex enum values', () => {
    spyOn(component.save, 'emit');
    component.formData = {
      enum_value: '0xFF',
      enum_value_name: 'MAX',
      enum_log_value: 'Maximum',
      enum_value_note: '',
    };

    component.onSubmit();

    expect(component.save.emit).not.toHaveBeenCalled();
  });
});
