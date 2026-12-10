import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { FormaPago } from '../../interfaces/formapago.interface';
import { FormaPagoModalComponent } from './formapago-modal.component';

describe('FormaPagoModalComponent', () => {
  let component: FormaPagoModalComponent;
  let fixture: ComponentFixture<FormaPagoModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormaPagoModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FormaPagoModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('includes the commission when creating a payment method', () => {
    component.formaPagoForm.setValue({
      nombre: 'Tarjeta',
      descripcion: 'Pago con tarjeta',
      activo: true,
      comision: 1.4
    });
    const savedForms: FormaPago[] = [];
    component.saveFormaPago.subscribe(formaPago => savedForms.push(formaPago));

    component.onSubmit();

    expect(savedForms.length).toBe(1);
    expect(savedForms[0].comision).toBe(1.4);
  });

  it('defaults the commission factor to 1.00', () => {
    expect(component.comision?.value).toBe(1);
  });

  it('loads the existing commission for editing a payment method', () => {
    component.isEdit = true;
    component.formaPago = {
      id: 2,
      nombre: 'Tarjeta',
      descripcion: 'Pago con tarjeta',
      activo: true,
      comision: '1.40'
    };
    component.ngOnChanges({
      formaPago: new SimpleChange(null, component.formaPago, true)
    });

    expect(component.comision?.value).toBe(1.4);
  });
});
