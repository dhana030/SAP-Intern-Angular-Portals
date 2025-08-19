import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorCdmemoComponent } from './vendor-cdmemo.component';

describe('VendorCdmemoComponent', () => {
  let component: VendorCdmemoComponent;
  let fixture: ComponentFixture<VendorCdmemoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorCdmemoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorCdmemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
