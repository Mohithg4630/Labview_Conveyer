import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCtechlistPage } from './sctechlist.page';

describe('SCtechlistPage', () => {
  let component: SCtechlistPage;
  let fixture: ComponentFixture<SCtechlistPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCtechlistPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
