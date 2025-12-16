import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScopeModalComponent } from './scope-modal.component';

describe('ScopeModalComponent', () => {
  let component: ScopeModalComponent;
  let fixture: ComponentFixture<ScopeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScopeModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScopeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
