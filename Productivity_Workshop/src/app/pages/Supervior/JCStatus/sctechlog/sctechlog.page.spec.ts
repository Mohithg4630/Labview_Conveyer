import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SctechlogPage } from './sctechlog.page';

describe('SctechlogPage', () => {
  let component: SctechlogPage;
  let fixture: ComponentFixture<SctechlogPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SctechlogPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
