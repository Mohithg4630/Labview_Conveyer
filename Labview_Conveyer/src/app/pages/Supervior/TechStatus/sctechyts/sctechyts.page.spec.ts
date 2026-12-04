import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCtechytsPage } from './sctechyts.page';

describe('SCtechytsPage', () => {
  let component: SCtechytsPage;
  let fixture: ComponentFixture<SCtechytsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCtechytsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
