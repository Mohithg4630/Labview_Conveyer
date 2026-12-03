import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCtechavlPage } from './sctechavl.page';

describe('SCtechavlPage', () => {
  let component: SCtechavlPage;
  let fixture: ComponentFixture<SCtechavlPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCtechavlPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
