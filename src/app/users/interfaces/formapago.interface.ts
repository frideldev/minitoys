export interface FormaPago {
  id?: number;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
  comision?: number | string | null;
  createdAt?: string;
  updatedAt?: string;
}
