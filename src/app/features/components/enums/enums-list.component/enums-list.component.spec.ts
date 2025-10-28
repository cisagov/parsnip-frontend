import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsListComponent } from './enums-list.component';

describe('EnumsListComponent', () => {
  let component: EnumsListComponent;
  let fixture: ComponentFixture<EnumsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
