import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParserFormModalComponent } from './parser-form-modal.component';

describe('ParserFormModalComponent', () => {
  let component: ParserFormModalComponent;
  let fixture: ComponentFixture<ParserFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParserFormModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParserFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
