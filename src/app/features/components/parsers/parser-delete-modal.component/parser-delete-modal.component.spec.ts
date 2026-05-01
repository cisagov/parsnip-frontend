import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParserDeleteModalComponent } from './parser-delete-modal.component';

describe('ParserDeleteModalComponent', () => {
  let component: ParserDeleteModalComponent;
  let fixture: ComponentFixture<ParserDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParserDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParserDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
