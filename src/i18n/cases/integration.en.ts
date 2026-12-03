import type { CaseStudy } from '../types'

export const integration: CaseStudy = {
  cover: 'cover',
  screen: 'after',
  story: [
    { title: 'Problem', text: 'The manager kept contracts across several systems, which raised the risk of mistakes and overdue closing documents' },
    {
      title: 'Task',
      text: 'At the business’s request, bring data from 1C and the website into one window, automate UTDs for government contracts and track their deadlines',
    },
    { title: 'Role', text: 'Product designer, the project took 3.5 months. Worked with a PM, a design lead, a second designer, an analyst, QA, 2 backend and 1 frontend developers' },
  ],
  sections: [
    {
      title: 'Process',
      blocks: [
        {
          type: 'text',
          text: [
            'I ran 3 interviews with a sales department manager. Below is their workspace',
          ],
        },
        { type: 'image', image: 'before' },
        { type: 'text', text: ['I studied the sales department’s workflows and mapped the key steps'] },
        { type: 'image', image: 'mainSteps' },
        { type: 'text', text: ['The interviews showed what really gets in the way'] },
        {
          type: 'notes',
          notes: [
            'Files and contracts are stored locally on the computer',
            'UTDs for government clients are made by hand, with no automation',
            'Invoices and contracts sit in different tabs, and the contract number has to be remembered',
            'Services are not linked to contracts and amendments',
          ],
        },
      ],
    },
    {
      title: 'Architecture',
      blocks: [
        { type: 'text', text: ['Based on the interviews and hands-on work in 1C:Fresh (the web version of 1C), I built a data model'] },
        { type: 'image', image: 'dataModel' },
        { type: 'text', text: ['I broke down the key scenarios for contracts, invoices, UTDs, amendments, counterparties and services'] },
        { type: 'image', image: 'scenario' },
        { type: 'text', text: ['I described the status model and the transitions between statuses'] },
        { type: 'image', image: 'statusFlow' },
      ],
    },
    {
      title: 'Hypotheses',
      blocks: [
        {
          type: 'text',
          text: [
            'Together with the PM we picked two metrics, ToT (time on task) and the number of missed UTDs. From the interviews and scenarios I wrote 4 hypotheses',
          ],
        },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            { text: 'If contracts, invoices and files live in one window, the manager switches between systems less and gets tasks done faster', metric: 'Time on task (ToT)' },
            { text: 'If the UTD is built into invoice creation and data is filled in automatically, the manager issues invoices faster and fixes details by hand less often', metric: 'Time on task (ToT)' },
            { text: 'If services are linked to a contract and amendment with exact dates, the balance calculates itself, with no manual reconciliation', metric: 'Time on task (ToT)' },
            { text: 'If the UTD status and deadline show up after an invoice is paid, the manager doesn’t miss the deadline or have to keep it in mind', metric: 'Missed UTDs' },
          ],
        },
      ],
    },
    {
      title: 'Contracts and invoices list',
      blocks: [
        {
          type: 'text',
          text: ['To check contracts against invoices without switching, I nested invoices as rows inside each contract and highlighted critical dates and statuses with color'],
        },
        { type: 'image', image: 'table' },
      ],
    },
    {
      title: 'Contract card',
      blocks: [
        {
          type: 'text',
          text: [
            'To keep everything about a contract in one place and stop storing files locally, I made a card with four tabs (invoices, contacts, services and documents) ordered by how often they’re used',
            'In the Services tab I replaced months with exact validity dates and the source, a contract or an amendment',
          ],
        },
        { type: 'video', video: 'card', start: 2500 },
      ],
    },
    {
      title: 'UTDs for government contracts',
      blocks: [
        {
          type: 'text',
          text: [
            'So the manager doesn’t forget the UTD, I turned invoice creation into a 3-step wizard where the UTD step is required for government contracts',
            'To move between documents quickly, I linked them, so one click from an invoice card opens the UTD or the contract',
          ],
        },
        { type: 'video', video: 'utd', start: 2000 },
      ],
    },
    {
      title: 'Service tracking',
      blocks: [
        {
          type: 'text',
          text: ['To avoid billing the same service twice, I made services selectable from a table in the invoice wizard. The total updates itself, and selected services become unavailable'],
        },
        { type: 'image', image: 'createAccount' },
      ],
    },
    {
      title: 'UTD control',
      blocks: [
        {
          type: 'text',
          text: [
            'So UTDs don’t go overdue after an invoice is paid, I added color statuses (pending, due soon, overdue) and a day countdown',
            'To close the task right away, I put UTD creation into the paid invoice card',
          ],
        },
        { type: 'video', video: 'control' },
      ],
    },
    {
      title: 'All scenarios at a glance',
      blocks: [
        { type: 'text', text: ['3 modules, 24 scenarios'] },
        { type: 'image', image: 'overview' },
      ],
    },
    {
      title: 'Expected impact',
      blocks: [
        { type: 'text', text: ['We set the goals from the manager’s estimates in the interviews and will compare them with measurements after release'] },
        {
          type: 'table',
          head: ['Metric', 'Now', 'Goal', 'How'],
          rows: [
            ['Time on task (ToT), updating 40+ counterparties', '2 working days', '10 hours', 'Data fills in by itself, with no cross-checking of 1C, the website and folders'],
            ['Missed UTDs', 'Often, all are issued on the 30th', '0', 'Statuses and deadline reminders'],
            ['Manager satisfaction (ASAT)', 'Not measured', 'At least 4 out of 5', 'Survey after release, once the department has more managers'],
          ],
        },
      ],
    },
  ],
}
