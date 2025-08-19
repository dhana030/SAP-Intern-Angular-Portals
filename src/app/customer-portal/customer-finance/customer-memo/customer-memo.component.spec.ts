import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerMemoComponent } from './customer-memo.component';

describe('CustomerMemoComponent', () => {
  let component: CustomerMemoComponent;
  let fixture: ComponentFixture<CustomerMemoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerMemoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerMemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
