import type { CaseStudy } from '../types'

export const x: CaseStudy = {
  cover: 'cover',
  screen: 'final',
  story: [
    { title: 'Problem', text: 'A user sends 15K USDT but gets declined because of a 5K limit. The reason and the operation status are unclear' },
    { title: 'Task', text: 'Guide the user from the decline to a completed transfer after passing KYC, without filling anything in twice' },
    { title: 'Role', text: 'Product designer. Worked with a PO, PM, BA, QA, a mobile developer and 2 backend developers' },
  ],
  sections: [
    {
      title: 'Process',
      blocks: [
        {
          type: 'text',
          text: [
            'The regulator required KYC in the product. The business analyst handed me the task after discussing it with the product owner and the team. I compared 7 financial services and studied open surveys on where users abandon verification',
          ],
        },
        {
          type: 'notes',
          notes: [
            { value: '20-60%', text: 'of users drop off in fintech and crypto KYC flows' },
            { value: '38%', text: 'abandoned the application because they lacked the required ID documents' },
            { value: '21%', text: 'abandoned it because it took too long, another 21% because of the amount of personal data' },
            { value: '60%', text: 'of respondents said they would abandon opening an account if the check takes longer than 40 seconds' },
          ],
        },
        {
          type: 'text',
          text: ['I collected the results in a Google Sheet for quick work. It covers audience and competitor analysis, hypotheses and the scenario'],
          link: { label: 'Open spreadsheet', href: 'https://docs.google.com/spreadsheets/d/1A7781zzPFgl0WKekvPMkX1Mc4OXblRplg_8GX1ngXe0/edit?gid=456598918#gid=456598918' },
        },
      ],
    },
    {
      title: 'Recurring problems',
      blocks: [
        { type: 'text', text: ['6 problems kept repeating across competitor flows'] },
        {
          type: 'notes',
          variant: 'compact',
          notes: [
            'It is not always clear which restriction stopped the transfer',
            'Raising the limit takes the user out of the transfer context',
            'Data may be lost when leaving KYC',
            'When documents are rejected, it is unclear what to fix',
            'After verification the transfer has to be set up again',
            'During the check there is no status or expected time',
          ],
        },
      ],
    },
    {
      title: 'Hypotheses',
      blocks: [
        { type: 'text', text: ['From the recurring problems and competitor analysis I formed hypotheses and the metrics to test them after release'] },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            {
              text: 'If we show the decline reason and the future limit, more users will start raising the limit',
              metric: 'Share of users who started verification among those who saw the limit error',
            },
            {
              text: 'If we keep the amount and recipient during the check, more users will complete the original transfer',
              metric: 'Share of users who passed KYC among those who started, and share who completed the original transfer within 24 hours',
            },
            { text: 'If we show the check stage and timing, users will contact support less often', metric: 'Number of requests about the check status' },
            {
              tag: 'Experiment idea',
              text: 'If we give a bonus for completing verification, more users will start it and open an investment account. Users who came only for the bonus and withdrew the money right after 7 days are counted separately',
              metric: 'Number of opened investment accounts and new client turnover',
              goal: 'Payback within 5 months',
            },
          ],
        },
      ],
    },
    {
      title: 'Additional research',
      blocks: [
        {
          type: 'text',
          text: ['The company earns on trading fees, so the bonus pays off only if a new client opens an investment account and starts trading. I requested product data from the analysts'],
        },
        { type: 'image', image: 'analytics' },
        {
          type: 'text',
          text: [
            'Together with the team we set bonus drop weights, for example 25 USDT with a 1.5% chance. In the simulation the average bonus is about 8.2 USDT, so acquisition costs $105.7 instead of $97.5 (+8.4%)',
            'With the bonus, the market order turnover at which a client pays back acquisition grows from $48.8K to $52.9K. Costs pay off in 2.5-3.5 months, and with a margin for less active clients in under 5 months*',
          ],
          note: '* Estimate covers trading fees only, without staking, transfers, services and maintenance costs',
        },
      ],
    },
    {
      title: 'User flow',
      blocks: [
        {
          type: 'text',
          text: ['I built a user flow to structure the solution. Verification continues the transfer scenario, saves progress and returns the user to the transfer'],
        },
        { type: 'image', image: 'userFlow', variant: 'filled' },
      ],
    },
    {
      title: 'Solution',
      blocks: [
        {
          type: 'text',
          text: [
            'Document checks take up to 5 minutes and can’t be sped up. So the transfer is saved and the result arrives as a push. On rejection the user goes back only to the problem step',
          ],
        },
        { type: 'video', video: 'flow', start: 1600, variant: 'phone' },
      ],
    },
    {
      title: 'Testing',
      blocks: [
        {
          type: 'text',
          text: [
            'I built a clickable prototype with Codex and tested it with 25 participants. The group included finance colleagues, exchange staff, traders and some B2B clients',
            'Each participant did two tasks, going from a limit decline to transfer confirmation and making a regular transfer. From the recordings I identified recurring problems and refined the interface',
          ],
        },
      ],
    },
    {
      title: 'Second iteration',
      blocks: [
        {
          type: 'text',
          text: [
            'The business added several transfer networks, so network selection moved to a screen before entering the amount. The other changes came from testing',
          ],
        },
        { type: 'image', image: 'newTransfer', variant: 'screens' },
        {
          type: 'text',
          text: [
            'An overloaded sheet made it hard to choose the next action. 13 of 25 participants missed the bonus, and 8 of 25 took the arrows and the fourth step for buttons',
            'I simplified the hierarchy. I removed the emphasis from the arrows, moved the bonus out of the steps into a separate block and made the steps lighter',
          ],
        },
        { type: 'image', image: 'newVerification', variant: 'screens' },
        {
          type: 'text',
          text: [
            'The bonus screen was overloaded with text, and the title repeated the first steps and made it harder to read',
            'I shortened the text and removed the repetition from the title',
          ],
        },
        { type: 'image', image: 'newGift', variant: 'screens' },
      ],
    },
    {
      title: 'Outcome',
      blocks: [
        {
          type: 'text',
          text: [
            'Release is planned for the end of Q4 2026, so there are no post-launch results yet. The scenario was tested on a prototype with 25 participants. I will test the hypotheses with the metrics listed in the Hypotheses section',
          ],
        },
      ],
    },
  ],
}
