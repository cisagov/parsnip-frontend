import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParserDetailComponent } from './parser-detail.component';

describe('ParserDetailComponent', () => {
  let component: ParserDetailComponent;
  let fixture: ComponentFixture<ParserDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParserDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParserDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
