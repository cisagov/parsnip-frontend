import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumsExpandedViewComponent } from './enums-expanded-view.component';

describe('EnumsExpandedViewComponent', () => {
  let component: EnumsExpandedViewComponent;
  let fixture: ComponentFixture<EnumsExpandedViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumsExpandedViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumsExpandedViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
