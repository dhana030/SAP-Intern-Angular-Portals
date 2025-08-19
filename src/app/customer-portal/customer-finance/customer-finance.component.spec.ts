import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerFinanceComponent } from './customer-finance.component';

describe('CustomerFinanceComponent', () => {
  let component: CustomerFinanceComponent;
  let fixture: ComponentFixture<CustomerFinanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerFinanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerFinanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
