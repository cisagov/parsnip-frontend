import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParserSelectorComponent } from './parser-selector.component';

describe('ParserSelectorComponent', () => {
  let component: ParserSelectorComponent;
  let fixture: ComponentFixture<ParserSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParserSelectorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParserSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
