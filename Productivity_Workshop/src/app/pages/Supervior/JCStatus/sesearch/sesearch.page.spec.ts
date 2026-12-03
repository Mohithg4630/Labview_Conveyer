import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SesearchPage } from './sesearch.page';

describe('SesearchPage', () => {
  let component: SesearchPage;
  let fixture: ComponentFixture<SesearchPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SesearchPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
