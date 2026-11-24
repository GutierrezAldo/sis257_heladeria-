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
      estado: producto.value.estado || 'ACTIVO',
      imagen: producto.value.imagen,
    }
    if (props.modoEdicion) {
      await http.patch(`${ENDPOINT}/${producto.value.id}`, body)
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
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <label for="nombre" class="font-semibold">Nombre <span class="text-red-500">*</span></label>
          <InputText id="nombre" v-model="producto.nombre" autocomplete="off" autofocus />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-1">
            <label for="precio" class="font-semibold">Precio (Bs.) <span class="text-red-500">*</span></label>
            <InputNumber id="precio" v-model="producto.precio" :min="0.1" :minFractionDigits="2" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="stock" class="font-semibold">Stock <span class="text-red-500">*</span></label>
            <InputNumber id="stock" v-model="producto.stock" :min="0" />
          </div>
        </div>

        <div v-if="props.modoEdicion" class="flex flex-col gap-1">
          <label for="estado" class="font-semibold">Estado <span class="text-red-500">*</span></label>
          <Select id="estado" v-model="producto.estado" :options="['ACTIVO', 'INACTIVO']" />
        </div>

        <div class="flex flex-col gap-1">
          <label for="imagen" class="font-semibold">URL Imagen</label>
          <InputText id="imagen" v-model="producto.imagen" placeholder="/images/product-1.jpg" />
        </div>
      </div>
      <div class="flex justify-end gap-2">
        <Button
          type="button"
          label="Cancelar"
          icon="pi pi-times"
          severity="secondary"
          @click="dialogVisible = false"
        ></Button>
        <Button type="button" label="Guardar" icon="pi pi-save" @click="handleSave"></Button>
      </div>
    </Dialog>
  </div>
</template>

<style scoped></style>


