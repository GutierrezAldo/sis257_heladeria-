<script setup lang="ts">
import type { Cliente } from '@/models/cliente'
import { computed, ref, watch } from 'vue'
import http from '@/plugins/axios'
import { Button, Dialog, InputText } from 'primevue'

const ENDPOINT = 'clientes'
const props = defineProps({
  mostrar: Boolean,
  cliente: {
    type: Object as () => Cliente,
    default: () => ({}) as Cliente,
  },
  modoEdicion: Boolean,
})
const emit = defineEmits<{
  (event: 'guardar', cliente: Cliente): void
  (event: 'close'): void
}>()
const cliente = ref<Cliente>({ ...props.cliente })
watch(
  () => props.cliente,
  (newVal) => {
    cliente.value = { ...newVal }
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
      ci: cliente.value.ci?.trim(),
      razonSocial: cliente.value.razonSocial?.trim(),
      telefono: cliente.value.telefono?.trim() || undefined,
      email: cliente.value.email?.trim() || undefined,
    }
    const response = props.modoEdicion
      ? await http.patch(`${ENDPOINT}/${cliente.value.id}`, body)
      : await http.post(ENDPOINT, body)
    emit('guardar', response.data)
    cliente.value = {} as Cliente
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
      :header="props.modoEdicion ? 'Editar Cliente' : 'Crear Cliente'"
      style="width: 28rem"
    >
      <div class="d-flex flex-column">
        <div class="mb-3">
          <label for="ci" class="form-label font-weight-bold">CI / NIT <span class="text-danger">*</span></label>
          <InputText id="ci" v-model="cliente.ci" class="w-100" autocomplete="off" autofocus />
        </div>

        <div class="mb-3">
          <label for="razonSocial" class="form-label font-weight-bold">Razón Social <span class="text-danger">*</span></label>
          <InputText id="razonSocial" v-model="cliente.razonSocial" class="w-100" autocomplete="off" />
        </div>

        <div class="mb-3">
          <label for="telefono" class="form-label font-weight-bold">Teléfono</label>
          <InputText id="telefono" v-model="cliente.telefono" class="w-100" autocomplete="off" />
        </div>

        <div class="mb-3">
          <label for="email" class="form-label font-weight-bold">Email</label>
          <InputText id="email" v-model="cliente.email" type="email" class="w-100" autocomplete="off" />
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

