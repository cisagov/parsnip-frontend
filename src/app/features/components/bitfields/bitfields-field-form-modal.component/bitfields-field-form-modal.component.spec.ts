import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { BitfieldsFieldFormModalComponent } from './bitfields-field-form-modal.component';
import { EnumService } from '../../../../services/enum.service';
import { ParserContextService } from '../../../../services/parser-context.service';

describe('BitfieldsFieldFormModalComponent', () => {
  let component: BitfieldsFieldFormModalComponent;
  let fixture: ComponentFixture<BitfieldsFieldFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BitfieldsFieldFormModalComponent],
      providers: [
        {
          provide: EnumService,
          useValue: {
            getEnumsForParser: () => of([{ enum_id: 1, enum_name: 'Status' }]),
          },
        },
        {
          provide: ParserContextService,
          useValue: {
            getParserId: () => 1,
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(BitfieldsFieldFormModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('bitfieldId', 1);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits numeric bit indexes when saving a field', () => {
    spyOn(component.save, 'emit');
    component.formData = {
      starting_bit: '1',
      ending_bit: '3',
      field_name: 'status',
      field_description: '',
      field_note: '',
      field_type: 'enum',
      reference_type: 'Status',
    };

    component.onSubmit();

    expect(component.save.emit).toHaveBeenCalledWith({
      starting_bit: 1,
      ending_bit: 3,
      field_name: 'status',
      field_description: '',
      field_note: '',
      field_type: 'enum',
      reference_type: 'Status',
    });
  });
});
