import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsExpandedViewComponent } from './objects-expanded-view.component';

describe('ObjectsExpandedViewComponent', () => {
  let component: ObjectsExpandedViewComponent;
  let fixture: ComponentFixture<ObjectsExpandedViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsExpandedViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsExpandedViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
