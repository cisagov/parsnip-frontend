import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectsGraphViewComponent } from './objects-graph-view.component';

describe('ObjectsGraphViewComponent', () => {
  let component: ObjectsGraphViewComponent;
  let fixture: ComponentFixture<ObjectsGraphViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectsGraphViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectsGraphViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
