<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import http from '@/plugins/axios'
import { useAuthStore } from '@/stores/index'
import { parseJwt } from '@/helpers/index'
import type { Producto } from '@/models/producto'
import type { Cliente } from '@/models/cliente'
import type { ItemCarrito, Venta } from '@/models/venta'
import VentaDetalleModal from '@/components/venta/VentaDetalleModal.vue'
import ClienteSave from '@/components/cliente/ClienteSave.vue'
import { AutoComplete, Button, InputNumber, Select } from 'primevue'

const authStore = useAuthStore()

const productos = ref<Producto[]>([])
const ventas = ref<Venta[]>([])
const clienteSeleccionado = ref<Cliente | null>(null)
const clientesSugeridos = ref<Cliente[]>([])
const tipoDescuento = ref<'BS' | 'PCT'>('BS')
const valorDescuento = ref(0)
const carrito = ref<ItemCarrito[]>([])
const procesando = ref(false)
const mostrarDetalle = ref(false)
const mostrarNuevoCliente = ref(false)
const ventaSeleccionada = ref<Venta | null>(null)

function verDetalle(venta: Venta) {
  ventaSeleccionada.value = venta
  mostrarDetalle.value = true
}

const esClienteSinDatos = computed(() => {
  return String(clienteSeleccionado.value?.ci || '').trim() === '0'
})

async function buscarClientes(event: { query: string }) {
  clientesSugeridos.value = await http
    .get('clientes/buscar', { params: { q: event.query } })
    .then((res) => res.data)
}

async function seleccionarSinDatos() {
  const res = await http.get('clientes/buscar', { params: { q: '0' } }).then((r) => r.data)
  const sn = res.find((c: Cliente) => String(c.ci).trim() === '0')
  if (sn) {
    clienteSeleccionado.value = sn
  } else {
    alert('No existe el cliente con CI 0 en la base de datos')
  }
}

function onClienteGuardado(nuevoCliente: Cliente) {
  mostrarNuevoCliente.value = false
  clienteSeleccionado.value = nuevoCliente
  clientesSugeridos.value = [nuevoCliente]
}

async function obtenerProductos() {
  const resProd = await http.get('productos')
  productos.value = resProd.data.filter((p: Producto) => p.estado === 'ACTIVO' && p.stock > 0)
}

async function obtenerVentas() {
  const resVen = await http.get('ventas')
  ventas.value = resVen.data
}

async function cargarDatos() {
  await Promise.all([obtenerProductos(), obtenerVentas()])
}

function agregarAlCarrito(producto: Producto) {
  const existente = carrito.value.find((item) => item.producto.id === producto.id)
  if (existente) {
    if (existente.cantidad < producto.stock) {
      existente.cantidad++
      existente.subtotal = Number((existente.cantidad * Number(producto.precio)).toFixed(2))
    } else {
      alert(`Solo hay ${producto.stock} unidades disponibles de ${producto.nombre}`)
    }
  } else {
    carrito.value.push({
      producto,
      cantidad: 1,
      subtotal: Number(producto.precio),
    })
  }
}

function actualizarSubtotal(item: ItemCarrito) {
  if (!item.cantidad || item.cantidad < 1) item.cantidad = 1
  if (item.cantidad > item.producto.stock) item.cantidad = item.producto.stock
  item.subtotal = Number((item.cantidad * Number(item.producto.precio)).toFixed(2))
}

const totalBruto = computed(() => {
  return carrito.value.reduce((acc, item) => acc + item.subtotal, 0)
})

const descuentoCalculado = computed(() => {
  const val = Number(valorDescuento.value || 0)
  if (tipoDescuento.value === 'PCT') {
    const pct = Math.min(100, Math.max(0, val))
    return Number(((totalBruto.value * pct) / 100).toFixed(2))
  }
  return Math.min(totalBruto.value, Math.max(0, val))
})

const totalFinal = computed(() => {
  return Math.max(0, totalBruto.value - descuentoCalculado.value)
})

async function registrarVenta() {
  if (!clienteSeleccionado.value?.id) {
    alert('Seleccione un cliente')
    return
  }
  if (carrito.value.length === 0) {
    alert('Agregue al menos un producto')
    return
  }

  procesando.value = true
  try {
    const payload = parseJwt(authStore.token || '')
    const idUsuario = payload.sub || 1

    await http.post('ventas', {
      idCliente: clienteSeleccionado.value.id,
      idUsuario,
      descuento: descuentoCalculado.value,
      detalles: carrito.value.map((item) => ({
        idProducto: item.producto.id,
        cantidad: item.cantidad,
      })),
    })

    alert('¡Venta registrada exitosamente!')
    carrito.value = []
    valorDescuento.value = 0
    clienteSeleccionado.value = null
    await cargarDatos()
  } catch (error: any) {
    const msg = error?.response?.data?.message
    alert(Array.isArray(msg) ? msg.join('\n') : msg || 'Error al registrar la venta')
  } finally {
    procesando.value = false
  }
}

onMounted(() => {
  cargarDatos()
})
</script>

<template>
  <div class="container my-5 py-4">
    <h1 class="mb-4">Punto de Venta (POS)</h1>

    <div class="row">
      <!-- Catálogo de Helados -->
      <div class="col-lg-7 mb-4">
        <h4 class="mb-3">Productos Disponibles</h4>
        <div class="row">
          <div v-for="producto in productos" :key="producto.id" class="col-md-6 mb-4">
            <div class="product-item d-flex flex-column align-items-center text-center bg-light rounded py-4 px-3 h-100 shadow-sm">
              <div class="bg-primary py-2 px-3 rounded mb-3">
                <h5 class="font-weight-bold text-white mb-0">Bs. {{ producto.precio }}</h5>
              </div>
              <div class="position-relative bg-primary rounded-circle mb-3 p-2" style="width: 110px; height: 110px;">
                <img
                  :src="producto.imagen || '/images/product-1.jpg'"
                  alt="producto"
                  class="rounded-circle w-100 h-100"
                  style="object-fit: cover;"
                />
              </div>
              <h5 class="font-weight-bold mb-1">{{ producto.nombre }}</h5>
              <small class="text-muted mb-3">Stock disponible: {{ producto.stock }}</small>
              <Button
                label="Agregar"
                icon="pi pi-shopping-cart"
                size="small"
                @click="agregarAlCarrito(producto)"
              />
            </div>
          </div>

        </div>
      </div>

      <!-- Carrito / Ticket -->
      <div class="col-lg-5 mb-4">
        <div class="bg-light rounded p-4 shadow-sm">
          <h4 class="mb-3">Detalle de Venta</h4>
          <p class="small text-muted mb-3">
            <span class="text-danger">*</span> Campos obligatorios para registrar la venta
          </p>

          <div class="mb-3">
            <label class="form-label font-weight-bold d-block">
              Cliente <span class="text-danger">*</span>
            </label>
            <div class="d-flex" style="gap: 0.5rem">
              <AutoComplete
                v-model="clienteSeleccionado"
                :suggestions="clientesSugeridos"
                optionLabel="razonSocial"
                placeholder="Buscar por nombre o CI..."
                forceSelection
                class="flex-grow-1"
                inputClass="w-100"
                @complete="buscarClientes"
              >
                <template #option="{ option }">
                  <div>{{ option.razonSocial }} <small class="text-muted">({{ option.ci }})</small></div>
                </template>
              </AutoComplete>
              <Button
                icon="pi pi-user-plus"
                severity="success"
                title="Nuevo Cliente"
                @click="mostrarNuevoCliente = true"
              />
              <Button
                label="S/N"
                :severity="esClienteSinDatos ? 'success' : 'secondary'"
                title="Cliente sin datos"
                @click="seleccionarSinDatos"
              />
            </div>
          </div>

          <h6 class="mb-2">Productos del pedido <span class="text-danger">*</span></h6>
          <div v-for="(item, index) in carrito" :key="item.producto.id" class="border-bottom py-2">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <strong>{{ item.producto.nombre }}</strong>
                <div class="small text-muted">
                  Bs. {{ item.producto.precio }} | Stock disp.: <strong>{{ item.producto.stock }}</strong>
                </div>
              </div>
              <div class="d-flex align-items-center" style="gap: 0.5rem">
                <label :for="`cantidad-${item.producto.id}`" class="small mb-0">
                  Cantidad <span class="text-danger">*</span>
                </label>
                <InputNumber
                  :inputId="`cantidad-${item.producto.id}`"
                  v-model="item.cantidad"
                  :min="1"
                  :max="item.producto.stock"
                  showButtons
                  buttonLayout="horizontal"
                  :inputStyle="{ width: '3rem', textAlign: 'center' }"
                  @update:modelValue="actualizarSubtotal(item)"
                />
                <Button icon="pi pi-trash" severity="danger" text @click="carrito.splice(index, 1)" />
              </div>
            </div>
          </div>
          <div v-if="carrito.length === 0" class="text-center text-muted py-3">
            El carrito está vacío
          </div>

          <div class="mt-3 pt-2 border-top">
            <div class="d-flex justify-content-between mb-2">
              <span>Subtotal:</span>
              <strong>Bs. {{ totalBruto.toFixed(2) }}</strong>
            </div>

            <div class="d-flex justify-content-between align-items-center mb-2">
              <label class="mb-0">Descuento / Promo:</label>
              <div class="d-flex align-items-center" style="gap: 0.35rem">
                <Select
                  v-model="tipoDescuento"
                  :options="[
                    { label: 'Bs.', value: 'BS' },
                    { label: '%', value: 'PCT' },
                  ]"
                  optionLabel="label"
                  optionValue="value"
                  style="width: 5rem"
                />
                <InputNumber
                  v-model="valorDescuento"
                  :min="0"
                  :max="tipoDescuento === 'PCT' ? 100 : totalBruto"
                  :minFractionDigits="tipoDescuento === 'PCT' ? 0 : 2"
                  :inputStyle="{ width: '5.5rem', textAlign: 'right' }"
                />
              </div>
            </div>
            <div v-if="descuentoCalculado > 0" class="d-flex justify-content-between text-success small mb-2">
              <span>Ahorro aplicado:</span>
              <span>- Bs. {{ descuentoCalculado.toFixed(2) }}</span>
            </div>

            <div class="d-flex justify-content-between mb-3 h5">
              <span>Total a Pagar:</span>
              <strong class="text-primary">Bs. {{ totalFinal.toFixed(2) }}</strong>
            </div>

            <Button
              label="Confirmar Venta"
              icon="pi pi-check"
              class="w-100"
              :loading="procesando"
              :disabled="carrito.length === 0 || !clienteSeleccionado"
              @click="registrarVenta"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Historial de Ventas -->
    <div class="mt-5">
      <h3 class="mb-3">Historial de Ventas</h3>
      <table class="table table-striped">
        <thead>
          <tr>
            <th>Nro.</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Vendedor</th>
            <th>Total (Bs.)</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(venta, index) in ventas" :key="venta.id">
            <td>{{ index + 1 }}</td>
            <td>{{ venta.fecha }}</td>
            <td>{{ venta.cliente?.razonSocial || 'S/N' }}</td>
            <td>{{ venta.usuario?.usuario || '-' }}</td>
            <td>{{ venta.totalVenta }}</td>
            <td>{{ venta.estado }}</td>
            <td>
              <Button
                icon="pi pi-eye"
                aria-label="Ver Detalle"
                text
                @click="verDetalle(venta)"
              />
            </td>
          </tr>
          <tr v-if="ventas.length === 0">
            <td colspan="7" class="text-center">No hay ventas registradas aún</td>
          </tr>
        </tbody>
      </table>
    </div>

    <VentaDetalleModal
      :mostrar="mostrarDetalle"
      :venta="ventaSeleccionada"
      @close="mostrarDetalle = false"
    />

    <ClienteSave
      :mostrar="mostrarNuevoCliente"
      :modoEdicion="false"
      @guardar="onClienteGuardado"
      @close="mostrarNuevoCliente = false"
    />
  </div>
</template>

<style scoped></style>

