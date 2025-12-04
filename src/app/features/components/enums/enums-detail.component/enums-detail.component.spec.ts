import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsDetailComponent } from './enums-detail.component';

describe('EnumsDetailComponent', () => {
  let component: EnumsDetailComponent;
  let fixture: ComponentFixture<EnumsDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
