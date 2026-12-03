import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonjclistPage } from './commonjclist.page';

describe('CommonjclistPage', () => {
  let component: CommonjclistPage;
  let fixture: ComponentFixture<CommonjclistPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonjclistPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
