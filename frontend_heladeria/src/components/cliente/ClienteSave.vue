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
const emit = defineEmits(['guardar', 'close'])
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
    if (props.modoEdicion) {
      await http.patch(`${ENDPOINT}/${cliente.value.id}`, body)
    } else {
      await http.post(ENDPOINT, body)
    }
    emit('guardar')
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
      <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <label for="ci" class="font-semibold">CI / NIT <span class="text-red-500">*</span></label>
          <InputText id="ci" v-model="cliente.ci" autocomplete="off" autofocus />
        </div>

        <div class="flex flex-col gap-1">
          <label for="razonSocial" class="font-semibold">Razón Social <span class="text-red-500">*</span></label>
          <InputText id="razonSocial" v-model="cliente.razonSocial" autocomplete="off" />
        </div>

        <div class="flex flex-col gap-1">
          <label for="telefono" class="font-semibold">Teléfono</label>
          <InputText id="telefono" v-model="cliente.telefono" autocomplete="off" />
        </div>

        <div class="flex flex-col gap-1">
          <label for="email" class="font-semibold">Email</label>
          <InputText id="email" v-model="cliente.email" type="email" autocomplete="off" />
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

