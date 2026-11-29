import type { CaseStudy } from '../types'

export const x: CaseStudy = {
  cover: 'cover',
  screen: 'final',
  story: [
    { title: 'Problem', text: 'A user sends 15K USDT but gets declined because of a 5K limit. The reason and the operation status are unclear' },
    { title: 'Task', text: 'Guide the user from the decline to a completed transfer after passing KYC, without filling anything in twice' },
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
            'Fintech and crypto KYC flows lose 20% to 60% of users',
            '38% abandoned the application because they lacked the required ID documents',
            '21% abandoned it because it took too long, another 21% because of the amount of personal data',
            '60% of respondents said they would abandon opening an account if the check takes longer than 40 seconds',
          ],
        },
        {
          type: 'text',
          text: ['I collected the results in a spreadsheet for quick work. It covers audience and competitor analysis, hypotheses and the scenario'],
          link: { label: 'Open spreadsheet', href: 'https://docs.google.com/spreadsheets/d/1A7781zzPFgl0WKekvPMkX1Mc4OXblRplg_8GX1ngXe0/edit?gid=456598918#gid=456598918' },
        },
      ],
    },
    {
      title: 'Recurring problems',
      blocks: [
        { type: 'text', text: ['Several problems kept repeating across the analyzed scenarios'] },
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
        { type: 'text', text: ['From user barriers and competitor analysis I formed hypotheses and the metrics to test them after release'] },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            'If we show the decline reason and the future limit, more users will start raising the limit. Measured by the share of users who started verification among those who saw the limit error',
            'If we keep the amount and recipient after the check, more users will repeat the transfer. Measured by the share of users who passed KYC among those who started and the share who completed the original transfer',
            'If we show the check stage and timing, users will contact support less often. Measured by the number of requests about the check status',
            {
              tag: 'Experiment idea',
              text: 'If we offer a reward for completing verification, the share of users who start it and the number of opened accounts will grow. Measured by the number of accounts and new client turnover. Users who came only for the bonus and withdrew the money within 7 days are counted separately. I checked the bonus payback in additional research',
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
          text: ['To test the reward hypothesis, I had to find out whether the bonus would pay off. I requested product data from the analysts'],
        },
        { type: 'image', image: 'analytics' },
        {
          type: 'text',
          text: [
            'Together with the team we set bonus drop weights, for example 25 USDT with a 1.5% chance. In the simulation the average bonus is about 8.2 USDT, so acquisition costs $105.7 instead of $97.5 (+8.4%)',
            'The market order turnover threshold grows from $48.8K to $52.9K. Costs pay off in 2.5-3.5 months, and with a margin for less active clients in under 5 months**',
          ],
          note: '** Estimate covers trading fees only, without staking, transfers, services and maintenance costs',
        },
      ],
    },
    {
      title: 'User flow',
      blocks: [
        {
          type: 'text',
          text: ['I built a user flow to structure the solution. Verification continues the transfer scenario, saves progress and brings the user back'],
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
            'I put the whole scenario into one flow, from the decline to a completed transfer. Verification continues the transfer, saves progress and returns the user to the operation',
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
      title: 'What changed after testing',
      blocks: [
        {
          type: 'text',
          text: [
            'The second iteration added a transfer network selector. The business expanded functionality and added several networks, so the network moved to a screen before entering the amount',
          ],
        },
        { type: 'image', image: 'newTransfer', variant: 'screens' },
        {
          type: 'text',
          text: [
            'An overloaded sheet made it hard to choose the next action. 13 of 25 participants missed the bonus, and 8 of 25 took the arrows and the fourth step for interactive elements',
            'I simplified the hierarchy. I removed the emphasis from the arrows, moved the bonus out of the steps into a separate block and made the steps lighter',
          ],
        },
        { type: 'image', image: 'newVerification', variant: 'screens' },
        {
          type: 'text',
          text: [
            'The bonus screen was overloaded with text, and the title repeated the first steps and made it harder to read',
            'I shortened the text and removed the repetition from the title. Now the conditions read faster and attention stays on the sequence of actions',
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
