import type { CaseStudy } from '../types'

export const stories: CaseStudy = {
  cover: 'cover',
  screen: 'final',
  story: [
    { title: 'Problem', text: 'To find out where a button leads, a manager opened every page of the story one by one and checked transitions by hand' },
    { title: 'Task', text: 'Show every transition in a story at once and flag errors right away' },
    { title: 'Role', text: 'Product designer, the project took 5 months. Worked with a PM, BA, QA, CTO, backend and frontend developers' },
  ],
  sections: [
    {
      title: 'Process',
      blocks: [
        {
          type: 'text',
          text: [
            'The task came from a business analyst. A broken transition sends the client to the wrong place, and the business loses a deal. So with the PM we picked two metrics, story build time (ToT) and the share of broken transitions (ER). Analytics on 17 published stories showed 4% of transitions were broken, and a complex story with hidden branches and external links took 25 minutes to build on average',
            'I ran contextual interviews with two managers. Most of their time goes into checking transitions by hand, and the diagram below shows how that check works',
          ],
        },
        { type: 'image', image: 'problems' },
      ],
    },
    {
      title: 'The old builder',
      blocks: [
        { type: 'text', text: ['Stories were switched with tabs above the canvas, and you could only see where a transition led after clicking the button'] },
        { type: 'image', image: 'old' },
      ],
    },
    {
      title: 'Hypotheses',
      blocks: [
        { type: 'text', text: ['I framed hypotheses along with the metrics to test them'] },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            { text: 'If the whole story structure fits on one screen, complex stories will take less time to build', metric: 'Story build time (ToT)' },
            { text: 'If the transition target sits next to the button, errors will be caught during setup instead of at the final check', metric: 'Share of broken transitions (ER) and build time (ToT)' },
            { text: 'If external links get a preview, a wrong link will be spotted without opening the site', metric: 'Share of broken transitions (ER)' },
            { text: 'If all errors are gathered in one list, the flow can be checked before publishing in a single pass', metric: 'Story build time (ToT)' },
          ],
        },
      ],
    },
    {
      title: 'Transitions in the editor',
      blocks: [
        { type: 'text', text: ['To show the whole structure, I replaced the tabs with a Structure panel that lists every story and its pages. Pages with transitions are marked with a link icon'] },
        { type: 'image', image: 'structure' },
        { type: 'text', text: ['To catch errors during setup, I added a label with the transition target right next to the button. All of its settings live in one block of the element panel, and the Show on map button opens the transition on the flow map, more on that below'] },
        { type: 'image', image: 'element' },
      ],
    },
    {
      title: 'Flow map',
      blocks: [
        { type: 'text', text: ['To fit the whole flow on one screen, I added a map. The transition list shows what is broken and the map shows where it sits in the flow, so both are needed. Pages follow the order they appear in, and under each one you can see a transition to a hidden story, an external link or an error'] },
        { type: 'image', image: 'map' },
        { type: 'text', text: ['On the left are the page buttons and an external link preview, on the right the transition list with errors highlighted. A wrong link shows up without opening the site'] },
        { type: 'image', image: 'sidebars' },
      ],
    },
    {
      title: 'Usability testing',
      blocks: [
        { type: 'text', text: ['I measured the effect on ToT and ER using complex flows. 7 iterations, in each one 2 managers built a story, 14 stories in total. Tasks across iterations were similar but differed in difficulty, so part of the speedup may come from habit'] },
        {
          type: 'notes',
          notes: [
            'In the first iterations managers made mistakes while getting used to the interface. From iteration 5 on there were no transition errors',
            'Average build time for a complex story went down from 25 minutes to 20 minutes 16 seconds and has stayed around 18 minutes since iteration 4',
          ],
        },
        { type: 'image', image: 'chart', variant: 'chart' },
      ],
    },
    {
      title: 'Outcome',
      blocks: [{ type: 'text', text: ['Build time for a complex story dropped by about 19%, and the share of broken transitions fell from 4% to zero'] }],
    },
    {
      title: 'Reflection',
      blocks: [
        {
          type: 'text',
          text: [
            'Duplicate links are not highlighted yet, though search finds them. I left automatic highlighting for the next step',
            'Next I would like to let managers edit transitions right on the map to cut build time even further',
          ],
        },
      ],
    },
  ],
}
