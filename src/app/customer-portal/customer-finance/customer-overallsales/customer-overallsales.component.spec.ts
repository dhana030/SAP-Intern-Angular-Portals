import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOverallsalesComponent } from './customer-overallsales.component';

describe('CustomerOverallsalesComponent', () => {
  let component: CustomerOverallsalesComponent;
  let fixture: ComponentFixture<CustomerOverallsalesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerOverallsalesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOverallsalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
