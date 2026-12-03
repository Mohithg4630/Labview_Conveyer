import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SependingJCPage } from './sependingjc.page';

describe('SependingJCPage', () => {
  let component: SependingJCPage;
  let fixture: ComponentFixture<SependingJCPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SependingJCPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
