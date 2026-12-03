import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StdashboardPage } from './stdashboard.page';

describe('StdashboardPage', () => {
  let component: StdashboardPage;
  let fixture: ComponentFixture<StdashboardPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(StdashboardPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
