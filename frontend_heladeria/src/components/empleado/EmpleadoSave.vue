<script setup lang="ts">
import type { Cargo, Empleado } from '@/models/empleado'
import { computed, onMounted, ref, watch } from 'vue'
import http from '@/plugins/axios'
import { Button, Dialog, InputText, Select } from 'primevue'

const cargos = ref<Cargo[]>([])

async function obtenerCargos() {
  cargos.value = await http.get('cargos').then((res) => res.data)
}

onMounted(() => {
  obtenerCargos()
})

const ENDPOINT = 'empleados'
const props = defineProps({
  mostrar: Boolean,
  empleado: {
    type: Object as () => Empleado,
    default: () => ({}) as Empleado,
  },
  modoEdicion: Boolean,
})
const emit = defineEmits(['guardar', 'close'])
const empleado = ref<Empleado>({ ...props.empleado })

watch(
  () => props.empleado,
  (newVal) => {
    empleado.value = { ...newVal }
  },
)

const dialogVisible = computed({
  get: () => props.mostrar,
  set: (value) => {
    if (!value) emit('close')
  },
})

function soloNumeros(event: Event) {
  const input = event.target as HTMLInputElement
  empleado.value.telefono = input.value.replace(/[^0-9]/g, '')
}

async function handleSave() {
  try {
    const body = {
      nombre: empleado.value.nombre,
      apellido: empleado.value.apellido,
      idCargo: empleado.value.idCargo,
      telefono: empleado.value.telefono,
      direccion: empleado.value.direccion,
    }
    if (props.modoEdicion) {
      await http.patch(`${ENDPOINT}/${empleado.value.id}`, body)
    } else {
      await http.post(ENDPOINT, body)
    }
    emit('guardar')
    empleado.value = {} as Empleado
    dialogVisible.value = false
  } catch (error: any) {
    const msg = error?.response?.data?.message
    alert(Array.isArray(msg) ? msg.join('\n') : msg || 'Error al guardar')
  }
}
</script>

<template>
  <div class="card flex justify-center">
    <Dialog
      v-model:visible="dialogVisible"
      :header="props.modoEdicion ? 'Editar Empleado' : 'Crear Empleado'"
      style="width: 28rem"
    >
      <div class="d-flex flex-column">
        <div class="mb-3">
          <label for="nombre" class="form-label font-weight-bold">Nombre <span class="text-danger">*</span></label>
          <InputText
            id="nombre"
            v-model="empleado.nombre"
            class="w-100"
            maxlength="50"
            autocomplete="off"
            autofocus
          />
        </div>
        <div class="mb-3">
          <label for="apellido" class="form-label font-weight-bold">Apellido <span class="text-danger">*</span></label>
          <InputText
            id="apellido"
            v-model="empleado.apellido"
            class="w-100"
            maxlength="50"
            autocomplete="off"
          />
        </div>
        <div class="mb-3">
          <label for="cargo" class="form-label font-weight-bold">Cargo <span class="text-danger">*</span></label>
          <Select
            id="cargo"
            v-model="empleado.idCargo"
            :options="cargos"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Seleccione un cargo"
            class="w-100"
          />
        </div>
        <div class="mb-3">
          <label for="telefono" class="form-label font-weight-bold">Teléfono <span class="text-danger">*</span></label>
          <InputText
            id="telefono"
            v-model="empleado.telefono"
            class="w-100"
            maxlength="20"
            autocomplete="off"
            @input="soloNumeros"
          />
        </div>
        <div class="mb-3">
          <label for="direccion" class="form-label font-weight-bold">Dirección <span class="text-danger">*</span></label>
          <InputText
            id="direccion"
            v-model="empleado.direccion"
            class="w-100"
            maxlength="150"
            autocomplete="off"
          />
        </div>
        <div class="d-flex justify-content-end mt-2" style="gap: 0.5rem">
          <Button
            type="button"
            label="Cancelar"
            icon="pi pi-times"
            severity="secondary"
            @click="dialogVisible = false"
          />
          <Button type="button" label="Guardar" icon="pi pi-save" @click="handleSave" />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped></style>