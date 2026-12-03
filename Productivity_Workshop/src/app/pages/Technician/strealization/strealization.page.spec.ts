import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StrealizationPage } from './strealization.page';

describe('StrealizationPage', () => {
  let component: StrealizationPage;
  let fixture: ComponentFixture<StrealizationPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(StrealizationPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
