const { test, expect } = require('./fixtures')
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
test('axe audit across every application page', async ({ page, request, appApi }) => {
  const origin = process.env.AUDIT_BASE_URL || 'http://localhost:5173'
  const baseline = Boolean(process.env.AUDIT_BASE_URL)
  const login = await request.post(appApi.origin + '/users/login', { data: { username: 'admin', password: 'admin' } })
  const { token } = await login.json()
  const headers = { Authorization: 'Bearer ' + token }
  const first = async resource => (await (await request.get(appApi.origin + '/' + resource, { headers })).json())[0]._id
  const routes = ['/login', '/', '/findclient', '/findevents', '/findservice', '/clientform', '/eventform', '/serviceform', '/clientdetails/' + await first('clients'), '/eventdetails/' + await first('events'), '/servicedetails/' + await first('services')]
  if (!baseline) routes.push('/unknown-path')
  const results = []
  await page.addInitScript(saved => localStorage.setItem('authToken', saved), token)
  for (const route of routes) {
    await page.goto(origin + route)
    await page.waitForLoadState('networkidle')
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
    const audit = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } })
      return { passes: result.passes.length, violations: result.violations.map(item => ({ id: item.id, impact: item.impact, description: item.description, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })) }
    })
    results.push({ route, ...audit })
  }
  const file = path.resolve(__dirname, '../../docs/accessibility-' + (baseline ? 'before' : 'after') + '.json')
  fs.writeFileSync(file, JSON.stringify({ tool: 'axe-core', baselineCommit: baseline ? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() : null, results }, null, 2))
  if (!baseline) expect(results.flatMap(result => result.violations).map(item => item.id)).toEqual([])
})
