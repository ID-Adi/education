<template>
  <div>
    <Dialog
      :options="{
        title: 'Bayar Tagihan',
      }"
      :modelValue="modelValue"
      @update:modelValue="emits('update:modelValue', $event)"
    >
      <template #body-content>
        <div class="flex flex-col gap-5">
          <div v-for="section in allFields" :key="section.section">
            <h4
              v-if="section.title"
              class="mb-2 text-xs font-semibold uppercase tracking-wide text-primary-700"
            >
              {{ section.title }}
            </h4>
            <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div
                v-for="field in section.fields"
                :key="field.name"
                :class="[field.hidden && 'hidden', field.full && 'md:col-span-2']"
              >
                <div class="mb-1.5 text-sm font-medium text-gray-700">
                  {{ field.label }}
                </div>
                <FormControl
                  v-if="
                    field.name === 'mobile_number' || field.name === 'email'
                  "
                  :type="field.type"
                  v-model="billingDetails[field.name]"
                  :placeholder="field.placeholder"
                  :disabled="field.readonly"
                  @change="validateFields()"
                />
                <FormControl
                  v-else
                  :type="field.type"
                  v-model="billingDetails[field.name]"
                  :placeholder="field.placeholder"
                  :disabled="field.readonly"
                  @change="validateFields()"
                />
                <ErrorMessage
                  v-if="field.name === 'mobile_number' && !isMobilePresent"
                  message="Nomor HP wajib diisi"
                  class="pt-1.5"
                />
                <ErrorMessage
                  v-if="field.name === 'email' && !isEmailPresent"
                  message="Email wajib diisi"
                  class="pt-1.5"
                />
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #actions="{ close }">
        <div class="flex flex-row-reverse gap-2">
          <Button
            class="!h-9 !bg-primary-500 hover:!bg-primary-600"
            variant="solid"
            @click="openPaymentGateway(close)"
            icon-left="external-link"
            :loading="paymentOptions.loading"
            label="Lanjut ke Pembayaran"
          />
          <Button label="Batal" @click="close" />
        </div>
      </template>
    </Dialog>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref } from 'vue'
import { FormControl, Dialog, createResource, ErrorMessage } from 'frappe-ui'
import { errorToast } from '../utils'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: false,
  },
  student: {
    type: Object,
    required: true,
  },
  row: {
    type: Object,
    required: true,
  },
})
const emits = defineEmits(['update:modelValue', 'success'])

onMounted(() => {
  const script = document.createElement('script')
  script.src = `https://checkout.razorpay.com/v1/checkout.js`
  document.body.appendChild(script)
})

const paymentOptions = createResource({
  url: 'education.education.billing.get_payment_options',
  makeParams() {
    return {
      doctype: 'Sales Invoice',
      docname: props.row.invoice,
      phone: billingDetails.mobile_number,
      country: billingDetails.country,
    }
  },
})

const paymentSuccessResource = createResource({
  url: 'education.education.billing.handle_payment_success',
})

const paymentFailureResource = createResource({
  url: 'education.education.billing.handle_payment_failure',
})

function openPaymentGateway(close) {
  if (!billingDetails.mobile_number || !billingDetails.email) {
    validateFields()
    return
  }
  paymentOptions.submit(
    {},
    {
      onSuccess(data) {
        data.handler = (response) => {
          handleSuccess(response, close)
        }
        let rzp = new Razorpay(data)
        rzp.open()
        rzp.on('payment.failed', (response) => handleFailure(response))
        rzp.on('payment.success', (response) => handleSuccess(response, close))
      },
      onError(err) {
        showError(err)
      },
    }
  )
}

function validateFields() {
  if (!billingDetails.mobile_number) {
    isMobilePresent.value = false
  }
  if (!billingDetails.email) {
    isEmailPresent.value = false
  }
  if (billingDetails.mobile_number && !billingDetails.email) {
    isMobilePresent.value = true
    isEmailPresent.value = false
  }
  if (billingDetails.email && !billingDetails.mobile_number) {
    isEmailPresent.value = true
    isMobilePresent.value = false
  }
  if (billingDetails.email && billingDetails.mobile_number) {
    isEmailPresent.value = true
    isMobilePresent.value = true
  }
}

function handleSuccess(response, close) {
  paymentSuccessResource.submit(
    {
      response: response,
      against_invoice: props.row.invoice,
      billing_details: billingDetails,
    },
    {
      onSuccess() {
        close()
        emits('success')
      },
      onError(err) {
        showError(err)
      },
    }
  )
}

function handleFailure(response) {
  paymentFailureResource.submit(
    {
      response: response,
      against_invoice: props.row.invoice,
      billing_details: billingDetails,
    },
    {
      onError(err) {
        showError(err)
      },
    }
  )
}

function showError(err) {
  console.log(err)
  errorToast('Terjadi kesalahan')
}

const isMobilePresent = ref(true)
const isEmailPresent = ref(true)

const billingDetails = reactive({
  program: props.row.program || '',
  student: props.student.student_name || '',
  amount: props.row.amount || '',
  id: props.student.name || '',
  mobile_number: '',
  email: props.student.student_email_id || '',
  address_line_1: props.student.address_line_1 || '',
  address_line_2: props.student.address_line_2 || '',
  city: props.student.city || '',
  state: props.student.state || '',
  country: props.student.country || '',
  pincode: props.student.pincode || '',
})

const allFields = [
  {
    section: 'student',
    title: 'Data Siswa',
    fields: [
      { label: 'Nama Siswa', name: 'student', type: 'data', readonly: true },
      { label: 'ID Siswa', name: 'id', type: 'data', readonly: true },
      { label: 'Jumlah', name: 'amount', type: 'data', readonly: true },
      { label: 'Program', name: 'program', type: 'data', readonly: true },
      { label: 'Nomor HP', name: 'mobile_number', type: 'data', placeholder: 'Contoh: 08123456789' },
      { label: 'Email', name: 'email', type: 'data', placeholder: 'nama@email.com' },
    ],
  },
  {
    section: 'address',
    title: 'Alamat Siswa',
    fields: [
      { label: 'Alamat 1', name: 'address_line_1', type: 'data', full: true },
      { label: 'Alamat 2', name: 'address_line_2', type: 'data', full: true },
      { label: 'Kota', name: 'city', type: 'data' },
      { label: 'Provinsi', name: 'state', type: 'data' },
      { label: 'Negara', name: 'country', type: 'data' },
      { label: 'Kode Pos', name: 'pincode', type: 'data' },
    ],
  },
]
</script>
