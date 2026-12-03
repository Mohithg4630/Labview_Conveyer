import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCtechydetailsPage } from './sctechydetails.page';

describe('SCtechydetailsPage', () => {
  let component: SCtechydetailsPage;
  let fixture: ComponentFixture<SCtechydetailsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCtechydetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
