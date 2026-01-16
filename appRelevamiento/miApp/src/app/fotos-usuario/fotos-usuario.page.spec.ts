import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FotosUsuarioPage } from './fotos-usuario.page';

describe('FotosUsuarioPage', () => {
  let component: FotosUsuarioPage;
  let fixture: ComponentFixture<FotosUsuarioPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FotosUsuarioPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
