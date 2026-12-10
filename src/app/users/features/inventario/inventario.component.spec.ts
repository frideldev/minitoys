import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { InventarioComponent } from './inventario.component';
import { InventarioStateService } from './services/inventario-state.service';
import { StockStateService } from './services/stock-state.service';
import { CategoriasStateService } from '../../../admin/services/categorias-state.service';
import { SubCategoriasStateService } from '../../../admin/services/subcategorias-state.service';
import { LugarStateService } from '../../../admin/services/lugar-state.service';
import { AuthService } from '../../../auth/services/auth.service';
import { environment } from '../../../../environments/environment';

describe('InventarioComponent', () => {
  const catalogColorPreferencesKey = 'catalog-color-preferences:v1:1';
  let component: InventarioComponent;
  let fixture: ComponentFixture<InventarioComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.removeItem(catalogColorPreferencesKey);
    await TestBed.configureTestingModule({
      imports: [InventarioComponent, HttpClientTestingModule],
      providers: [
        provideRouter([]),
        {
          provide: InventarioStateService,
          useValue: { state: () => ({ status: 'idle' }), refreshData: jasmine.createSpy() }
        },
        { provide: StockStateService, useValue: {} },
        {
          provide: CategoriasStateService,
          useValue: {
            state: () => ({
              categorias: [{ id: 1, nombre: 'Juguetes', tipo: 'producto' }],
              status: 'success'
            }),
            refreshData: jasmine.createSpy()
          }
        },
        {
          provide: SubCategoriasStateService,
          useValue: { state: () => ({ categorias: [], status: 'success' }), refreshData: jasmine.createSpy() }
        },
        {
          provide: LugarStateService,
          useValue: { state: () => ({ lugares: [], status: 'success' }), refreshData: jasmine.createSpy() }
        },
        {
          provide: AuthService,
          useValue: {
            getCurrentUser: () => ({
              id: 1,
              name: 'Test',
              username: 'test',
              email: 'test@example.com',
              id_sucursal: 1,
              id_rol: 2,
              token: 'test-token',
              token_type: 'Bearer'
            })
          }
        }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .overrideComponent(InventarioComponent, { set: { template: '<div></div>', imports: [] } })
    .compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(InventarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.removeItem(catalogColorPreferencesKey);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('previews and downloads the PDF catalog without calling the HTML endpoint', () => {
    spyOn(URL, 'createObjectURL').and.returnValue('blob:catalog-pdf');
    component.catalogSelectedCategories.add(1);
    component.catalogPrimaryColorControl.setValue('#123456');
    component.catalogSecondaryColorControl.setValue('#abcdef');

    component.previewCatalogPdf();
    expect(httpMock.match(`${environment.API_URL}/v2/htmlCatalogo`).length).toBe(0);
    const pdfRequest = httpMock.expectOne(`${environment.API_URL}/v2/getPdfCatalogo`);
    expect(pdfRequest.request.method).toBe('POST');
    expect(pdfRequest.request.body.catalogo.sucursal_id).toBe(1);
    expect(pdfRequest.request.body.formato_catalogo.color_primario).toBe('#123456');
    expect(pdfRequest.request.body.formato_catalogo.color_secundario).toBe('#abcdef');
    expect(JSON.parse(localStorage.getItem(catalogColorPreferencesKey) ?? '{}')).toEqual({
      color_primario: '#123456',
      color_secundario: '#abcdef'
    });
    pdfRequest.flush(new Blob(['%PDF']));

    expect(component.showCatalogPreview).toBeTrue();
    expect(component.catalogPreviewUrl).not.toBeNull();

    const clickSpy = spyOn(HTMLAnchorElement.prototype, 'click');
    component.downloadCatalogPdf();
    expect(clickSpy).toHaveBeenCalled();
  });

  it('restores saved catalog colors when opening the catalog modal', () => {
    localStorage.setItem(catalogColorPreferencesKey, JSON.stringify({
      color_primario: '#123456',
      color_secundario: '#abcdef'
    }));

    component.openCatalogModal();

    expect(component.catalogPrimaryColorControl.value).toBe('#123456');
    expect(component.catalogSecondaryColorControl.value).toBe('#abcdef');
  });
});
