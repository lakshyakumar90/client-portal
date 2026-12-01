// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { demoWorkspace } from '../data/demo'
import { DeliverablesPage } from './Deliverables'
import { ProjectsPage } from './Projects'
import { Overview } from './Overview'
import { SupportPage } from './Support'
import { ReportsPage } from './Reports'

let container: HTMLDivElement
let root: Root
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})
afterEach(async () => { await act(async () => root.unmount()); container.remove() })
async function render(page: React.ReactNode) { await act(async () => root.render(<MemoryRouter>{page}</MemoryRouter>)) }
async function click(label: string) {
  const button = [...container.querySelectorAll('button')].find((item) => item.textContent?.trim() === label)
  expect(button, `button ${label}`).toBeTruthy()
  await act(async () => button!.click())
}
async function search(label: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
function visibleDeliveryTitles() { return [...container.querySelectorAll('.portal-record-name')].map((item) => item.textContent) }

describe('Client workspace review navigation', () => {
  it('narrows deliverables by project while retaining the selected review state', async () => {
    await render(<DeliverablesPage workspace={demoWorkspace}/>); await click('Show filters')
    const select=container.querySelector<HTMLSelectElement>('select[aria-label="Filter deliverables by project"]')!
    const project=demoWorkspace.projects[1]
    await act(async()=>{select.value=project.id;select.dispatchEvent(new Event('change',{bubbles:true}))})
    await click('Changes requested')
    expect(visibleDeliveryTitles()).toEqual(demoWorkspace.deliverables.filter(item=>item.project_id===project.id&&item.status==='client_changes_requested').map(item=>item.title))
  })
  it('filters the support inbox and opens request composition on demand', async () => {
    const ticket=demoWorkspace.support_tickets[0]
    const workspace={...demoWorkspace,support_tickets:[ticket,{...ticket,id:'search-fixture',subject:'Independent ticket search fixture'}]}
    await render(<SupportPage workspace={workspace} busy={false} onCreate={async()=>{}} onReply={async()=>{}}/>)
    await search('Search support requests','Independent ticket search fixture')
    expect(container.querySelectorAll('.portal-support-ticket-row')).toHaveLength(1)
    expect(container.querySelector('.portal-support-ticket-row')?.textContent).toContain('Independent ticket search fixture')
    expect(container.querySelector('.support-create-form input')).toBeNull()
    await click('New request')
    expect(container.querySelector('.support-create-form input')).toBeTruthy()
  })
  it('recovers published reports after an empty search', async () => {
    await render(<ReportsPage workspace={demoWorkspace} mode="demo"/>); await search('Search reports','no matching published report')
    expect(container.textContent).toContain('No matching updates'); await search('Search reports','')
    expect(container.querySelectorAll('.report-card')).toHaveLength(demoWorkspace.reports.length)
  })

  it('keeps revision requests independently reachable from the approved view', async () => {
    await render(<DeliverablesPage workspace={demoWorkspace}/>)
    await click('Changes requested')
    expect(visibleDeliveryTitles()).toEqual(demoWorkspace.deliverables.filter((item) => item.status === 'client_changes_requested').map((item) => item.title))
    expect(container.querySelector('[aria-pressed="true"]')?.textContent).toBe('Changes requested')
    await click('Approved')
    expect(visibleDeliveryTitles()).toEqual(demoWorkspace.deliverables.filter((item) => item.status === 'approved').map((item) => item.title))
  })
  it('combines a project search with the selected delivery state and recovers from an empty result', async () => {
    await render(<DeliverablesPage workspace={demoWorkspace}/>)
    await search('Search deliverables', 'no matching project')
    expect(container.textContent).toContain('No matching deliverables')
    expect(visibleDeliveryTitles()).toEqual([])
    await search('Search deliverables', demoWorkspace.projects[0].name)
    expect(visibleDeliveryTitles()).toEqual(demoWorkspace.deliverables.filter((item) => item.project_name === demoWorkspace.projects[0].name).map((item) => item.title))
  })
  it('keeps project searches recoverable without changing project navigation', async () => {
    await render(<ProjectsPage workspace={demoWorkspace}/>)
    await search('Search projects', 'not a project')
    expect(container.textContent).toContain('No matching projects')
    await search('Search projects', '')
    expect(container.querySelectorAll('.workspace-project-record')).toHaveLength(demoWorkspace.projects.length)
  })
  it('switches the project summary and stages together while keeping review links scoped to deliverables', async () => {
    await render(<Overview workspace={demoWorkspace}/>)
    const select = container.querySelector<HTMLSelectElement>('select[aria-label="Project in focus"]')!
    const project = demoWorkspace.projects[1]
    await act(async () => { select.value = project.id; select.dispatchEvent(new Event('change',{bubbles:true})) })
    const stages = [...container.querySelectorAll('.workspace-stage-row')]
    expect(stages).toHaveLength(demoWorkspace.milestones.filter((item) => item.project_id === project.id).length)
    for (const stage of stages) expect(stage.getAttribute('href')).toBe(`/projects/${project.id}`)
    for (const item of container.querySelectorAll('.workspace-review-item')) expect(item.getAttribute('href')).toMatch(/^\/deliverables\//)
  })
})
