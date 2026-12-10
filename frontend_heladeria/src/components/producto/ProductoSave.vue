<script setup lang="ts">
import type { Producto } from '@/models/producto'
import { computed, ref, watch } from 'vue'
import http from '@/plugins/axios'
import { Button, Dialog, InputNumber, InputText, Select } from 'primevue'

const ENDPOINT = 'productos'
const props = defineProps({
  mostrar: Boolean,
  producto: {
    type: Object as () => Producto,
    default: () => ({}) as Producto,
  },
  modoEdicion: Boolean,
})
const emit = defineEmits(['guardar', 'close'])
const producto = ref<Producto>({ ...props.producto })
watch(
  () => props.producto,
  (newVal) => {
    producto.value = { ...newVal }
  },
)

const dialogVisible = computed({
  get: () => props.mostrar,
  set: (value) => {
    if (!value) emit('close')
  },
})

async function handleSave() {
  try {
    const body = {
      nombre: producto.value.nombre,
      precio: Number(producto.value.precio),
      stock: Number(producto.value.stock),
      imagen: producto.value.imagen,
    }
    if (props.modoEdicion) {
      await http.patch(`${ENDPOINT}/${producto.value.id}`, {
        ...body,
        estado: producto.value.estado,
      })
    } else {
      await http.post(ENDPOINT, body)
    }
    emit('guardar')
    producto.value = {} as Producto
    dialogVisible.value = false
  } catch (error: any) {
    alert(error?.response?.data?.message)
  }
}
</script>

<template>
  <div class="card flex justify-center">
    <Dialog
      v-model:visible="dialogVisible"
      :header="props.modoEdicion ? 'Editar Producto' : 'Crear Producto'"
      style="width: 28rem"
    >
      <div class="d-flex flex-column">
        <div class="mb-3">
          <label for="nombre" class="form-label font-weight-bold">Nombre <span class="text-danger">*</span></label>
          <InputText id="nombre" v-model="producto.nombre" class="w-100" autocomplete="off" autofocus />
        </div>

        <div class="row mb-3">
          <div class="col-6">
            <label for="precio" class="form-label font-weight-bold">Precio (Bs.) <span class="text-danger">*</span></label>
            <InputNumber id="precio" v-model="producto.precio" :min="0.1" :minFractionDigits="2" class="w-100" inputClass="w-100" />
          </div>
          <div class="col-6">
            <label for="stock" class="form-label font-weight-bold">Stock <span class="text-danger">*</span></label>
            <InputNumber id="stock" v-model="producto.stock" :min="0" class="w-100" inputClass="w-100" />
          </div>
        </div>

        <div v-if="props.modoEdicion" class="mb-3">
          <label for="estado" class="form-label font-weight-bold">Estado <span class="text-danger">*</span></label>
          <Select id="estado" v-model="producto.estado" :options="['ACTIVO', 'INACTIVO']" class="w-100" />
        </div>

        <div class="mb-3">
          <label for="imagen" class="form-label font-weight-bold">URL Imagen</label>
          <InputText id="imagen" v-model="producto.imagen" class="w-100" placeholder="/images/product-1.jpg" />
        </div>

        <div class="d-flex justify-content-end mt-2" style="gap: 0.5rem">
          <Button type="button" label="Cancelar" icon="pi pi-times" severity="secondary" @click="dialogVisible = false" />
          <Button type="button" label="Guardar" icon="pi pi-save" @click="handleSave" />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped></style>


