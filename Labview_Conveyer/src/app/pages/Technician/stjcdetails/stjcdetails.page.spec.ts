import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StJCdetailsPage } from './stjcdetails.page';

describe('StJCdetailsPage', () => {
  let component: StJCdetailsPage;
  let fixture: ComponentFixture<StJCdetailsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(StJCdetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
