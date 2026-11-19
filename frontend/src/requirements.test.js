import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { formatDate } from './utils/formatDate'
import { errorMessage } from './utils/errors'
import { useApi } from './composables/useApi'
import SearchBar from './components/SearchBar.vue'
import DataTable from './components/DataTable.vue'
import ConfirmModal from './components/ConfirmModal.vue'
vi.mock('vue-toastification', () => ({ useToast: () => ({ error: vi.fn(), success: vi.fn(), info: vi.fn() }) }))
const chart = vi.hoisted(() => ({ update: vi.fn(), destroy: vi.fn(), created: vi.fn() }))
vi.mock('chart.js', () => ({ registerables: [], Chart: class {
  static register() {}
  constructor(canvas, options) { this.data = options.data; chart.created(canvas, options) }
  update() { chart.update() }
  destroy() { chart.destroy() }
} }))
import { useChart } from './composables/useChart'
import { useLoggedInUserStore } from './store/loggedInUser'
import { apiClient } from './api/api'
import { routeAccess } from './router'

describe('shared formatting', () => {
  it('formats dates consistently in UTC including leap years', () => {
    expect(formatDate('2026-01-02T23:00:00Z')).toBe('01/02/2026')
    expect(formatDate('2024-02-29')).toBe('02/29/2024')
  })
  it.each([null, undefined, '', 'invalid'])('handles invalid date %s', input => expect(formatDate(input)).toBe(''))
  it('renders thrown values without object coercion', () => {
    expect(errorMessage(new Error('Failed'))).toBe('Failed')
    expect(errorMessage('Readable')).toBe('Readable')
    expect(errorMessage({ detail: 'private' })).toBe('Unable to complete the request')
    expect(errorMessage(null)).toBe('Unable to complete the request')
  })
})

describe('useApi', () => {
  it('starts loading before the immediate dashboard request renders', () => {
    expect(useApi(vi.fn(), { immediate: true }).loading.value).toBe(true)
    expect(useApi(vi.fn()).data.value).toBe(null)
  })
  it('tracks loading and success', async () => {
    let resolve
    const api = useApi(() => new Promise(done => { resolve = done }))
    const pending = api.execute()
    expect(api.loading.value).toBe(true)
    resolve(['client']); await pending
    expect(api.data.value).toEqual(['client'])
    expect(api.loading.value).toBe(false)
  })
  it('shows normalized errors and retries the same search', async () => {
    const call = vi.fn().mockRejectedValueOnce(new Error('Unable to reach the server')).mockResolvedValue(['found'])
    const api = useApi(call)
    await api.execute({ searchBy: 'name', name: 'Demo' })
    expect(api.error.value).toBe('Unable to reach the server')
    expect(api.loading.value).toBe(false)
    await api.execute()
    expect(call.mock.calls[1][0]).toEqual({ searchBy: 'name', name: 'Demo' })
    expect(api.data.value).toEqual(['found'])
    expect(api.error.value).toBe(null)
    await api.execute(null)
    expect(call.mock.calls[2][0]).toBe(null)
  })
  it('ignores an older response arriving after a newer search', async () => {
    let resolveOld
    const call = vi.fn().mockImplementationOnce(() => new Promise(done => { resolveOld = done })).mockResolvedValueOnce(['new'])
    const api = useApi(call), old = api.execute('old')
    await api.execute('new'); resolveOld(['stale']); await old
    expect(api.data.value).toEqual(['new'])
  })
})

describe('SearchBar', () => {
  const options = [
    { value: 'name', label: 'Name', fields: [{ key: 'firstName', label: 'First name' }, { key: 'lastName', label: 'Last name' }] },
    { value: 'number', label: 'Phone', fields: [{ key: 'phoneNumber', label: 'Phone number' }] }
  ]
  it('emits API field names and trimmed values', async () => {
    const wrapper = mount(SearchBar, { props: { label: 'Client', options } })
    await wrapper.find('input').setValue(' Ada ')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')[0][0]).toEqual({ searchBy: 'name', firstName: 'Ada', lastName: '' })
    wrapper.unmount()
  })
  it('switches fields and clears values and selection', async () => {
    const wrapper = mount(SearchBar, { props: { label: 'Client', options } })
    await wrapper.find('select').setValue('number')
    await wrapper.find('input').setValue('7135551234')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')[0][0]).toEqual({ searchBy: 'number', phoneNumber: '7135551234' })
    await wrapper.find('button[type=button]').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.find('select').element.value).toBe('name')
    expect(wrapper.find('input').element.value).toBe('')
    wrapper.unmount()
  })
})

describe('DataTable', () => {
  const rows = Array.from({ length: 15 }, (_, i) => ({ _id: String(i), value: 15 - i }))
  const columns = [{ field: 'value', label: 'Value' }]
  it('paginates, sorts three ways and resets after search results change', async () => {
    const wrapper = mount(DataTable, { props: { rows, columns } })
    expect(wrapper.findAll('tbody tr')).toHaveLength(10)
    await wrapper.findAll('.pagination button')[1].trigger('click')
    expect(wrapper.findAll('tbody tr')).toHaveLength(5)
    expect(wrapper.text()).toContain('Showing 11-15 of 15')
    const header = wrapper.find('th button')
    await header.trigger('click'); expect(wrapper.find('tbody td').text()).toBe('1')
    await header.trigger('click'); expect(wrapper.find('tbody td').text()).toBe('15')
    await header.trigger('click'); expect(wrapper.find('th').attributes('aria-sort')).toBe('none')
    await wrapper.setProps({ rows: [{ _id: 'new', value: 42 }] })
    expect(wrapper.find('tbody td').text()).toBe('42')
    expect(wrapper.text()).toContain('Showing 1-1 of 1')
    wrapper.unmount()
  })
  it('supports keyboard activation and scoped column slots', async () => {
    const listener = vi.fn()
    const wrapper = mount(DataTable, { props: { rows, columns, onRowClick: listener }, slots: { 'cell-value': ({ value }) => 'Custom ' + value } })
    expect(wrapper.find('tbody tr').attributes('tabindex')).toBe('0')
    await wrapper.find('tbody tr').trigger('keydown', { key: 'Enter' })
    expect(listener).toHaveBeenCalledWith(rows[0])
    expect(wrapper.find('tbody td').text()).toBe('Custom 15')
    wrapper.unmount()
  })
  it('shows a clear empty state', () => {
    const wrapper = mount(DataTable, { props: { rows: [], columns } })
    expect(wrapper.text()).toContain('No results')
    expect(wrapper.text()).toContain('Showing 0-0 of 0')
    wrapper.unmount()
  })
})

describe('confirmation dialog', () => {
  let wrapper
  afterEach(() => { wrapper?.unmount(); document.body.innerHTML = '' })
  it('traps focus, cancels on Escape and restores focus', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger); trigger.focus()
    wrapper = mount(ConfirmModal, { attachTo: document.body })
    const answer = wrapper.vm.confirm('Delete service?')
    await nextTick()
    const [cancel, confirm] = document.querySelectorAll('[role=dialog] button')
    expect(document.activeElement).toBe(cancel)
    cancel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    expect(document.activeElement).toBe(confirm)
    confirm.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(document.activeElement).toBe(cancel)
    cancel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(await answer).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })
  it('requires explicit Delete to confirm', async () => {
    wrapper = mount(ConfirmModal, { attachTo: document.body })
    const answer = wrapper.vm.confirm('Delete client?'); await nextTick()
    document.querySelectorAll('[role=dialog] button')[1].click()
    expect(await answer).toBe(true)
  })
})

describe('chart lifecycle', () => {
  it('updates props and destroys each mounted chart', async () => {
    const Component = defineComponent({ props: ['label', 'chartData'], setup(props) {
      const canvas = ref(null); useChart(canvas, props, 'bar', 'Attendance'); return { canvas }
    }, template: '<canvas ref="canvas" />' })
    const wrapper = mount(Component, { props: { label: ['One'], chartData: [1] } })
    expect(chart.created).toHaveBeenCalledOnce()
    await wrapper.setProps({ label: ['Two'], chartData: [2] })
    expect(chart.update).toHaveBeenCalledOnce()
    wrapper.unmount(); expect(chart.destroy).toHaveBeenCalledOnce()
  })
})

const token = (claims = {}) => [btoa(JSON.stringify({ alg: 'HS256' })), btoa(JSON.stringify({ name: 'user', role: 'viewer', exp: Math.floor(Date.now() / 1000) + 3600, ...claims })), 'signature'].join('.')
describe('session and editor route guards', () => {
  beforeEach(() => { setActivePinia(createPinia()); localStorage.clear(); delete apiClient.defaults.headers.common.Authorization })
  it('restores authorization on refresh and clears everything on logout', () => {
    const saved = token(); localStorage.setItem('authToken', saved)
    const store = useLoggedInUserStore()
    expect(store.restoreSession()).toBe(true)
    expect(store.role).toBe('viewer')
    expect(apiClient.defaults.headers.common.Authorization).toBe('Bearer ' + saved)
    store.logout()
    expect(localStorage.getItem('authToken')).toBe(null)
    expect(store.isLoggedIn).toBe(false)
    expect(apiClient.defaults.headers.common.Authorization).toBeUndefined()
  })
  it.each(['broken', token({ exp: 1 }), token({ name: '' })])('clears corrupted/expired tokens', saved => {
    localStorage.setItem('authToken', saved)
    expect(useLoggedInUserStore().restoreSession()).toBe(false)
    expect(localStorage.getItem('authToken')).toBe(null)
  })
  it.each(['/clientform', '/eventform', '/serviceform'])('blocks a viewer opening %s', path => {
    localStorage.setItem('authToken', token())
    expect(routeAccess({ meta: { requiresAuth: true, requiresEditor: true }, fullPath: path }, useLoggedInUserStore())).toBe('/')
  })
  it('allows editors and redirects logged-out users', () => {
    const route = { meta: { requiresAuth: true, requiresEditor: true }, fullPath: '/clientform' }
    localStorage.setItem('authToken', token({ name: 'admin', role: 'editor' }))
    const store = useLoggedInUserStore()
    expect(routeAccess(route, store)).toBeUndefined()
    localStorage.clear()
    expect(routeAccess(route, store)).toEqual({ path: '/login', query: { redirect: '/clientform' } })
  })
})
