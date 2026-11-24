export interface Cargo {
  id: number
  nombre: string
  descripcion?: string
}

export interface Empleado {
  id: number
  nombre: string
  apellido: string
  idCargo: number
  cargo?: Cargo
  telefono: string
  direccion: string
}
