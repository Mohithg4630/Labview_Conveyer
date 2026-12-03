import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SCtechwiplPage } from './sctechwipl.page';

describe('SCtechwiplPage', () => {
  let component: SCtechwiplPage;
  let fixture: ComponentFixture<SCtechwiplPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SCtechwiplPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
