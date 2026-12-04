import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCdashboardPage } from './scdashboard.page';

describe('SCdashboardPage', () => {
  let component: SCdashboardPage;
  let fixture: ComponentFixture<SCdashboardPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCdashboardPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
