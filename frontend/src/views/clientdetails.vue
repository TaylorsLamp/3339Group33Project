<!-- This view allows a user to view/update a specific client's information. -->
<template>
  <section>
    <!--Header-->
    <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
      Client Details
    </h1>
    <div class="px-10 py-20">
      <!-- grid container -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">Personal Details</h2>
        <!-- First Name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">First Name</span>
            <span style="color: #ff0000">*</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="client.firstName" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.firstName.$error" class="text-red-500">
            First Name is required
          </span>
        </div>

        <!-- Middle name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Middle Name</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="client.middleName" />
          </label>
        </div>

        <!-- Last Name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Last Name</span>
            <span style="color: #ff0000">*</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="client.lastName" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.lastName.$error" class="text-red-500">
            Last Name is required
          </span>
        </div>
        <div></div>
        <!-- Email input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Email</span>
            <input :disabled="user.role !== 'editor'" type="email"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.email" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.email.$error" class="text-red-500">
            Valid Email is required
          </span>
        </div>
        <!-- Phone number input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Phone Number</span>
            <span style="color: #ff0000">*</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              pattern="^[0-9]{3}[0-9]{3}[0-9]{4}$" v-model="client.phoneNumber.primary" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.phoneNumber.primary.$error" class="text-red-500">
            <span v-if="v$.client.phoneNumber.primary.required.$invalid">Phone Number is required</span>
            <span
              v-else-if="!v$.client.phoneNumber.primary.required.$invalid && v$.client.phoneNumber.primary.numeric.$invalid">
              Phone Number must contain only digits
            </span>
            <span
              v-else-if="!v$.client.phoneNumber.primary.required.$invalid && !v$.client.phoneNumber.primary.numeric.$invalid && (v$.client.phoneNumber.primary.minLength.$invalid || v$.client.phoneNumber.primary.maxLength.$invalid)">
              Phone Number must be exactly 10 digits
            </span>
          </span>
        </div>
        <!-- Alternative phone number input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Alternative Phone Number</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              pattern="[0-9]{3}[0-9]{3}[0-9]{4}" v-model="client.phoneNumber.alternate" />
          </label>
        </div>
      </div>

      <!-- grid container -->
      <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">Address Details</h2>
        <!-- Address 1 input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Address Line 1</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.line1" />
          </label>
        </div>
        <!-- Address 2 input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Address Line 2</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.line2" />
          </label>
        </div>
        <!-- City input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">City</span>
            <span style="color: #ff0000">*</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.city" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.address.city.$error" class="text-red-500">
            City is required
          </span>
        </div>
        <div></div>
        <!-- County input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">County</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.county" />
          </label>
        </div>
        <!-- Zip code input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Zip Code</span>
            <input :disabled="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.zip" />
          </label>
        </div>
        <div></div>
      </div>

      <!-- grid container -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div class="flex justify-between mt-10 mr-20"></div>
        <!--Update Client submit button-->
        <div class="flex justify-between mt-10 mr-20">
          <button @click="submitUpdateClient" type="submit" class="bg-green-700 disabled:opacity-50 text-white rounded"
            :disabled="user.role !== 'editor'">
            Update Client
          </button>
        </div>
        <!--Delete Client button-->
        <div class="flex justify-between mt-10 mr-20">
          <button @click="submitDeleteClient" type="submit" class="bg-red-700 disabled:opacity-50 text-white rounded"
            :disabled="user.role !== 'editor'">
            Delete Client
          </button>
        </div>
        <!--Go back button-->
        <div class="flex justify-between mt-10 mr-20">
          <button type="reset" class="border border-red-700 bg-white text-red-700 rounded" @click="router.back()">
            Go back
          </button>
        </div>
      </div>
    </div>

    <hr class="mt-10 mb-10" />

    <!-- Client Event Information -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 mr-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">Events for Client</h2>
        <h3 class="italic">Click table row to view event details</h3>
      </div>
      <div class="flex flex-col col-span-2">
        <DataTable caption="Client event registrations" :columns="eventColumns" :rows="clientEvents" @row-click="row => router.push('/eventdetails/' + row._id)">
          <template #cell-actions="{ row }"><button v-if="user.role === 'editor'" type="button" class="secondary-button" :aria-label="'Remove registration for ' + row.name" @click.stop="removeClientFromEvent(client._id, row._id)" @keydown.stop>Remove</button></template>
        </DataTable>
      </div>

      <div class="flex flex-col">
        <!--MultiSelect to add client to events-->
        <label for="event-registration">Events to register (use Ctrl or Command to select several)</label>
        <select id="event-registration" v-model="eventsSelected" multiple size="6" :disabled="user.role !== 'editor'">
          <option v-for="event in eventsFiltered" :key="event._id" :value="event._id">{{ nameWithDate(event) }}</option>
        </select>
        <div class="flex justify-between">
          <!--button to add client to events-->
          <button @click="addClientToEvent" type="submit" class="mt-5 bg-red-700 disabled:opacity-50 text-white rounded"
            :disabled="eventsSelected.length === 0 || user.role !== 'editor'">
            Add Client to Selected Events
          </button>
        </div>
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
// Composition API: route params and reactive form state replace Options API data and methods.
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required, email, numeric, minLength, maxLength } from '@vuelidate/validators'
import { useLoggedInUserStore } from '../store/loggedInUser'
import { getClientById, getClientEvents, getNonClientEvents, registerAttendee, deregisterAttendee, updateClient, deleteClientbyId } from '../api/api'
import { useToast } from 'vue-toastification'

// Composition API composables expose routing and navigation without an instance-based this.
const deleteDialog = ref(null)
const route = useRoute()
const router = useRouter()
const toast = useToast()
const user = useLoggedInUserStore()
const eventsFiltered = ref([])
const eventsSelected = ref([])
const clientEvents = ref([])
const eventColumns = [{ label: 'Event Name', field: 'name' }, { label: 'Date', field: 'date', render: row => formatDate(row.date) }, { label: 'Actions', field: 'actions' }]
const client = reactive({
  firstName: null, middleName: null, lastName: null, email: null,
  phoneNumber: { primary: null, alternate: null },
  address: { line1: null, line2: null, city: null, county: null, zip: null }
})
const rules = {
  client: {
    firstName: { required }, lastName: { required }, email: { email },
    phoneNumber: { primary: { required, numeric, minLength: minLength(10), maxLength: maxLength(10) } },
    address: { city: { required } }
  }
}
const v$ = useVuelidate(rules, { client })

// These functions use the reactive refs above directly rather than Options API methods.

function nameWithDate({ name, date }) {
  return `${name} (${formatDate(date)})`
}
async function removeClientFromEvent(clientId, eventId) {
  if (user.role !== 'editor') return
  try {
    const result = await deregisterAttendee(eventId, clientId)
    toast.success(result.message || 'Client removed from event')
  } catch (error) {
    toast.error(errorMessage(error))
  }
  try {
    clientEvents.value = await getClientEvents(route.params.id)
    eventsFiltered.value = await getNonClientEvents(route.params.id)
  } catch (error) {
    toast.error(errorMessage(error))
  }
}
async function addClientToEvent() {
  if (user.role !== 'editor') return
  try {
    const promises = eventsSelected.value.map((eventId) => registerAttendee(eventId, client._id))
    await Promise.all(promises)
    clientEvents.value = await getClientEvents(route.params.id)
    eventsFiltered.value = await getNonClientEvents(route.params.id)
    eventsSelected.value = []
  } catch (error) {
    toast.error(errorMessage(error))
  }
}
async function submitUpdateClient() {
  if (user.role !== 'editor') return
  await v$.value.$validate()
  if (v$.value.$error) return
  try {
    const response = await updateClient(route.params.id, client)
    router.push('/findclient')
    toast.success(response)
  } catch (error) {
    toast.error(errorMessage(error))
  }
}
async function submitDeleteClient() {
  if (user.role !== 'editor' || !await deleteDialog.value.confirm('Delete this record? This cannot be undone.')) return
  try {
    const response = await deleteClientbyId(route.params.id)
    toast.success(response)
    router.push('/findclient')
  } catch (error) {
    toast.error(errorMessage(error))
  }
}

onMounted(async () => {
  try {
    const [clientResponse, clientEventsResponse, nonClientEventsResponse] = await Promise.all([
      getClientById(route.params.id), getClientEvents(route.params.id), getNonClientEvents(route.params.id)
    ])
    Object.assign(client, clientResponse)
    clientEvents.value = clientEventsResponse
    eventsFiltered.value = nonClientEventsResponse
  } catch (error) {
    toast.error(errorMessage(error))
  }
})
</script>
