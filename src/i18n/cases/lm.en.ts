import type { CaseStudy } from '../types'

export const lm: CaseStudy = {
  cover: 'cover',
  screen: 'final',
  story: [
    { title: 'Problem', text: 'Messengers and VPNs are blocked in Russia, and mobile internet is shut down region by region. Families in different cities lose contact, and older people cannot set up a VPN' },
    { title: 'Task', text: 'Build a messenger that delivers text without a VPN or a phone number, works on EDGE, and whose server cannot read the conversation' },
    { title: 'Role', text: 'Product design engineer. It is a personal project, so I did the research, interface, protocol and the Expo app myself. Design took 1.5 weeks, the alpha test 2 weeks' },
  ],
  sections: [
    {
      title: 'Research',
      blocks: [
        { type: 'text', text: ['I gathered requirements from open data. I went through 60+ sources on blocking, internet shutdowns and iOS restrictions'] },
        {
          type: 'notes',
          notes: [
            { value: '11,298', text: 'times mobile internet was restricted in the regions from May to December 2025, according to Verstka' },
            { value: 'February 2026', text: 'WhatsApp was blocked, and Telegram calls have been restricted since August 2025, according to The Moscow Times' },
            { value: '57%', text: 'of Russians do not use a VPN, and banks and marketplaces ask to turn it off, according to a Russian Field survey' },
            { value: '279K', text: 'base stations in Russia run on 2G, about 30% of all stations, according to CNews' },
          ],
        },
        { type: 'text', text: ['The research covers segments, analogues, a barrier map and job stories with sources. The hypotheses below grew out of them'], link: { label: 'Open research', href: `${import.meta.env.BASE_URL}research/lm-en.html` } },
      ],
    },
    {
      title: 'Hypotheses',
      blocks: [
        { type: 'text', text: ['I formed hypotheses and metrics from the barriers and job stories in the research. I set the targets as guidelines for the beta, since there is no baseline to compare against yet'] },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            {
              text: 'If a name is enough to sign in and no phone number is needed, most people who install the app will reach the first message',
              metric: 'Share of installs after which a person sent a first message',
              goal: '70%',
            },
            {
              text: 'If the invitation goes out as one SMS in Latin letters and shows who it is from, most invited people will create a connection',
              metric: 'Share of invitation links that led to a connection',
              goal: '60%',
            },
            {
              text: 'If a message fits in one packet and the connection holds, it reaches the server on EDGE in under 1 second. The estimate gives 0.52 s, and I kept the rest as a reserve for losses',
              metric: 'Time to the "Sent" status on EDGE',
              goal: 'Under 1 s at p50 and p95',
            },
            {
              text: 'If "Delivered" is set only by the recipient receipt, the sender is less likely to duplicate the message in another messenger',
              metric: 'Share of people who duplicated a message in another messenger, by survey',
              goal: 'Under 20%',
            },
          ],
        },
      ],
    },
    {
      title: 'Interface',
      blocks: [
        { type: 'text', text: ['A name is enough to sign in, no phone number needed. The invitation link is written in Latin letters and goes out as one SMS, even when other messengers are blocked'] },
        { type: 'video', video: 'link', start: 450, variant: 'flush' },
        { type: 'text', text: ['Pressing and holding a message from the other person opens a menu. The "Select" item lets you mark messages and delete them'] },
        { type: 'video', video: 'actions', start: 583, variant: 'flush' },
        { type: 'text', text: ['The chat history is stored only on the phone, so the cache limit ranges from 50 MB to 1 GB. Clearing the cache deletes messages, while the chats stay'] },
        { type: 'video', video: 'settings', start: 667, variant: 'flush' },
      ],
    },
    {
      title: 'Architecture',
      blocks: [
        { type: 'text', text: ['The server works like a post office. It forwards encrypted envelopes and knows no names or texts. Instead of phone numbers it has random mailboxes'] },
        { type: 'image', image: 'delivery', variant: 'solid' },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            { tag: 'Network', text: 'There is only one server for now, and its address can be blocked. The next step is a backup address. Under whitelists LM works only over Wi-Fi' },
            { tag: 'Security', text: 'With push, the server will also see the device token. A link can be intercepted until it is reset. A code verified by voice will protect against that' },
          ],
        },
      ],
    },
    {
      title: 'Packet',
      blocks: [
        { type: 'text', text: ['The target network is EDGE, so one message is one packet with no extra requests. A 50-character message weighs 88 bytes, and 116 bytes together with the WebSocket and TLS headers, as measured on a test stand'] },
        { type: 'image', image: 'packet', variant: 'solid' },
        {
          type: 'text',
          text: [
            'Text is encoded at 1 byte per character for Cyrillic, Latin letters and digits. In regular UTF-8 Cyrillic takes 2 bytes, and the same message would weigh up to 50 bytes more. Emoji and rare characters go through UTF-8, so mixed text weighs more but arrives whole',
            'Signal and SimpleX pad packets to hide the message length, and I do not. SimpleX pads every block to 16 KB, while on EDGE size matters more',
            'Most of the traffic is eaten not by messages but by reconnections. A TLS handshake with a real certificate chain weighs about 4.5 KB by estimate, and session resumption cuts it to 1.3 KB as measured. With 35 reconnections a day, this reduces traffic from 4.7 to 1.4 MB a month',
          ],
        },
      ],
    },
    {
      title: 'Encryption',
      blocks: [
        { type: 'text', text: ['The public key is passed in the invitation link, so the server cannot substitute it. A connection is created in 2 packets, and every message is encrypted with its own key'] },
        { type: 'image', image: 'encryption', variant: 'solid' },
        {
          type: 'notes',
          variant: 'list',
          notes: [
            { tag: 'Done', text: 'I did not write my own cryptography and used the noble libraries audited by Cure53. They run in Expo Go without native modules' },
            { tag: 'Postponed', text: 'I postponed changing the chat key on every reply to the version after the MVP. It adds 32 bytes to a message, which is +36% to the packet weight' },
          ],
        },
      ],
    },
    {
      title: 'Alpha test',
      blocks: [
        {
          type: 'text',
          text: [
            'I tested the alpha version for 2 weeks on 3 of my own devices, 2 iPhones and 1 Android. There were no live users in the alpha, and the server ran on my home PC',
            'LM ran in Expo Go without a VPN on Wi-Fi and mobile networks. I emulated EDGE with Network Link Conditioner on iPhone and the "2G only" mode on Android. I did not set packet loss, so a real network will give worse times',
          ],
        },
        {
          type: 'notes',
          notes: [
            { value: '1,260', text: 'messages in 2 weeks, some of them sent by a load script' },
            { value: '180', text: 'of the 1,260 messages went over emulated EDGE, and I measured send time on them' },
            { value: '0.7 s', text: 'to the server on EDGE at the median and 2.9 s in 95% of cases' },
            { value: '1.4 s', text: 'from pressing "Create connection" to a ready chat on EDGE' },
          ],
        },
        { type: 'image', image: 'daily', variant: 'solid' },
        { type: 'text', text: ['The alpha has no push, so messages and the "Delivered" status arrived only when LM was opened. The alpha could not check hypothesis 4, push will arrive in the beta'] },
      ],
    },
    {
      title: 'What I changed after the test',
      blocks: [
        { type: 'text', text: ['I went through two weeks of logs. I found 3 problems and fixed them'] },
        { type: 'image', image: 'statuses', variant: 'solid' },
      ],
    },
    {
      title: 'Result',
      blocks: [
        { type: 'text', text: ['The alpha on 3 of my own devices gave first signals on speed and the offline queue. I will check people\'s behavior in the beta'] },
        {
          type: 'table',
          head: ['Hypothesis', 'Target', 'Alpha', 'Conclusion'],
          rows: [
            ['Sign-in without a number', '70%', 'Not tested', 'Needs people, will check in the beta'],
            ['Invitation in one SMS', '60%', 'Not tested', 'The SMS split into 3 parts, fixed. Will check conversion in the beta'],
            ['Sending on EDGE under 1 s', 'p50 and p95 under 1 s', '0.7 s and 2.9 s', 'Median is on target, p95 is not'],
            ['"Delivered" by receipt', 'Under 20%', 'Not tested', 'Will check by survey in the beta'],
          ],
        },
        { type: 'text', text: ['The server is now moving from a home PC to a VPS, so there is no public build yet. After the move I will release the beta in TestFlight with push and test the hypotheses on the first users'] },
      ],
    },
    {
      title: 'Reflection',
      blocks: [
        {
          type: 'text',
          text: ['I started with the protocol and bytes, but I should have started with 5 conversations with relatives. I collected the barriers from open data, but never saw an older person open a link from an SMS. In the next project I will show a prototype to people first and only then sit down to the protocol'],
        },
      ],
    },
  ],
}
