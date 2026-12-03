import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCtechpausePage } from './sctechpause.page';

describe('SCtechpausePage', () => {
  let component: SCtechpausePage;
  let fixture: ComponentFixture<SCtechpausePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCtechpausePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
