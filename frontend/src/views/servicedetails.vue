<!-- This view allows a user to update a specific service's information. -->
<template>
  <section>
    <!--Header-->
    <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
      Service Details
    </h1>
    <div class="px-10 py-20">
        <!-- grid container -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          <h2 class="text-2xl font-bold">Service Details</h2>
          <!-- Service Name input field -->
          <div class="flex flex-col">
            <label class="block">
              <span class="text-gray-700">Service Name</span>
              <span style="color: #ff0000">*</span>
              <input :disabled="user.role !== 'editor'" type="text"
                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                v-model="service.name" />
            </label>
            <span v-if="v$.service.name.$error" class="text-red-500">
              Service Name is required
            </span>
          </div>

          <!-- Description input field -->
          <div class="flex flex-col">
            <label>
              <span class="text-gray-700">Description:</span>
              <textarea :disabled="user.role !== 'editor'"
                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                v-model="service.description"></textarea>
            </label>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          <div></div>
          <!-- form field: update service description -->
          <div class="flex flex-col">
            <label class="block">
              <span class="text-gray-700">Service Status</span>
              <span style="color: #ff0000">*</span>
              <div class="mt-1">
                <label class="inline-flex items-center">
                  <input :disabled="user.role !== 'editor'" type="radio" class="form-radio" value="Active" v-model="service.status">
                  <span class="ml-2">Active</span>
                </label>
                <label class="inline-flex items-center ml-6">
                  <input :disabled="user.role !== 'editor'" type="radio" class="form-radio" value="Inactive" v-model="service.status">
                  <span class="ml-2">Inactive</span>
                </label>
              </div>
            </label>
          </div>
        </div>

        <!-- grid container -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          <div></div>
          <!-- Update Service button -->
          <div class="flex justify-between mt-10 mr-20">
            <div class="flex justify-between mt-10 mr-25">
              <button @click="submitServiceUpdate" type="submit" class="bg-green-700 disabled:opacity-50 text-white rounded"
                :disabled="user.role !== 'editor'">
                Update Service
              </button>
            </div>
          </div>
          <!--Delete Service button-->
          <div class="flex justify-between mt-20 mr-20">
            <button @click="submitDeleteService" type="submit" class="bg-red-700 disabled:opacity-50 text-white rounded"
              :disabled="user.role !== 'editor'">
              Delete Service
            </button>
          </div>
          <!--Go back button-->
          <div class="flex justify-between mt-20 mr-20">
            <button type="reset" class="border border-red-700 bg-white text-red-700 rounded" @click="router.back()">
              Go back
            </button>
          </div>
        </div>
    </div>

    <hr class="mt-10 mb-10" />
    <!-- Display Found Data -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <!--List of Events table-->
      <div class="ml-10">
        <h2 class="text-2xl font-bold">List of Events</h2>
        <h3 class="italic">Click table row to view event details</h3>
      </div>
      <div class="flex flex-col col-span-2">
        <DataTable caption="Events using this service" :columns="eventColumns" :rows="events" @row-click="row => router.push('/eventdetails/' + row._id)" />
      </div>
    </div>
  </section>
  <ConfirmModal ref="deleteDialog" />
</template>

<script setup>
import ConfirmModal from '../components/ConfirmModal.vue'
import DataTable from '../components/DataTable.vue'
import { errorMessage } from '../utils/errors'
import { formatDate } from '../utils/formatDate'
// Composition API: route-driven service state and validation use reactive, refs, and mount hooks.
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { useLoggedInUserStore } from '../store/loggedInUser'
import { getServiceById, getEventsByServiceId, updateService, deleteService } from '../api/api'
import { useToast } from 'vue-toastification'

const deleteDialog = ref(null)
const route = useRoute()
const router = useRouter()
const toast = useToast()
const user = useLoggedInUserStore()
const service = reactive({ name: null, description: null, status: null })
const events = ref([])
const eventColumns = [{ label: 'Event Name', field: 'name' }, { label: 'Event Date', field: 'date', render: row => formatDate(row.date) }, { label: 'Address', field: 'address.line1' }]
const rules = { service: { name: { required } } }
const v$ = useVuelidate(rules, { service })



async function submitServiceUpdate() {
  if (user.role !== 'editor') return
  await v$.value.$validate()
  if (v$.value.$error) return
  try {
    const response = await updateService(route.params.id, service)
    router.push('/findservice')
    toast.success(response)
  } catch (error) {
    toast.error(errorMessage(error))
  }
}

async function submitDeleteService() {
  if (user.role !== 'editor' || !await deleteDialog.value.confirm('Delete this record? This cannot be undone.')) return
  try {
    if (events.value.length != 0) {
      toast.info('Service can not be deleted since it is being used by events.')
      return
    }
    const response = await deleteService(route.params.id)
    toast.success(response)
    router.push('/findservice')
  } catch (error) {
    toast.error(errorMessage(error))
  }
}

onMounted(async () => {
  try {
    const [serviceResponse, eventsResponse] = await Promise.all([
      getServiceById(route.params.id), getEventsByServiceId(route.params.id)
    ])
    Object.assign(service, serviceResponse)
    events.value = eventsResponse
  } catch (error) {
    toast.error(errorMessage(error))
  }
})
</script>
