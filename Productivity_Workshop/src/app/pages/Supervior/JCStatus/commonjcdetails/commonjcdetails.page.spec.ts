import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonjcdetailsPage } from './commonjcdetails.page';

describe('CommonjcdetailsPage', () => {
  let component: CommonjcdetailsPage;
  let fixture: ComponentFixture<CommonjcdetailsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonjcdetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
