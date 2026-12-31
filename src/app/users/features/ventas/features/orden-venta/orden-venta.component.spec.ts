import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthStateService } from '../../../../../auth/services/auth-state.service';
import { FormasPagoStateService } from '../../../../services/formaspago-state.service';
import { FormaPago } from '../../../../interfaces/formapago.interface';
import { VentasStateService } from '../../services/ventas-state.service';
import { VentasUIService } from '../../services/ventas-ui.service';
import { OrdenVentaComponent } from './orden-venta.component';

describe('OrdenVentaComponent', () => {
  let component: OrdenVentaComponent;
  let fixture: ComponentFixture<OrdenVentaComponent>;
  const formasPagoState = signal<{ formasPago: FormaPago[] }>({ formasPago: [] });

  beforeEach(async () => {
    formasPagoState.set({ formasPago: [] });

    await TestBed.configureTestingModule({
      imports: [OrdenVentaComponent],
      providers: [
        {
          provide: FormasPagoStateService,
          useValue: { state: formasPagoState, refreshData: jasmine.createSpy('refreshData') }
        },
        { provide: AuthStateService, useValue: { getCurrentUser: () => null } },
        { provide: VentasStateService, useValue: {} },
        { provide: VentasUIService, useValue: {} }
      ]
    })
      .overrideComponent(OrdenVentaComponent, { set: { template: '', imports: [] } })
      .compileComponents();

    fixture = TestBed.createComponent(OrdenVentaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('defaults to the active Efectivo payment method when payment methods load and after clearing', () => {
    formasPagoState.set({
      formasPago: [
        { id: 2, nombre: 'Efectivo inactivo', activo: false },
        { id: 3, nombre: 'QR', activo: true },
        { id: 4, nombre: 'Efectivo', activo: true }
      ]
    });
    fixture.detectChanges();

    expect(component.ordenForm.get('forma_pago_id')?.value).toBe('4');

    component.limpiarOrden();

    expect(component.ordenForm.get('forma_pago_id')?.value).toBe('4');
  });

  it('treats a 1.40 payment commission factor as 40% and adds it to the total', () => {
    formasPagoState.set({
      formasPago: [{ id: 5, nombre: 'Tarjeta', activo: true, comision: '1.40' }]
    });
    component.ordenState.setProductos([
      { id: 1, descripcion: 'Producto', cantidad: 1, precioUnitario: 50, subtotal: 50 }
    ]);
    component.ordenForm.patchValue({ forma_pago_id: '5', descuento: 0 });

    expect(component.subtotal()).toBe(50);
    expect(component.comisionPorcentaje()).toBeCloseTo(40);
    expect(component.comisionMonto()).toBe(20);
    expect(component.total()).toBe(70);
  });

  it('allows selecting any active payment method in preventa even with adelanto > 0', () => {
    formasPagoState.set({
      formasPago: [
        { id: 1, nombre: 'Efectivo', activo: true },
        { id: 2, nombre: 'QR', activo: true },
        { id: 3, nombre: 'Inactivo', activo: false }
      ]
    });

    expect(component.esPreventa).toBeFalse();

    component.setTipoVenta('preventa');
    component.ordenForm.patchValue({ adelanto: 25 });

    expect(component.esPreventa).toBeTrue();
    expect(component.formasPagoFiltradas.map(fp => fp.nombre)).toEqual(['Efectivo', 'QR']);

    component.setTipoVenta('directa');

    expect(component.esPreventa).toBeFalse();
    expect(component.ordenForm.get('adelanto')?.value).toBe(0);
  });
});
