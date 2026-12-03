import type { CaseStudy } from '../types'

export const voidApp: CaseStudy = {
  cover: 'cover',
  screen: 'final',
  story: [
    { title: 'Problem', text: 'Work calls are in English, and my level is B1. While a phrase is being translated in my head, the conversation moves on, and answering to the point without preparation is hard' },
    { title: 'Task', text: 'Build a window on top of Meet and Zoom that translates the other person on the fly and suggests an answer. Void builds the answer from the vault, a folder of notes about work, projects and people' },
    { title: 'Role', text: 'Product design engineer. It is a personal project, so the scenarios, the interface in Figma and the Electron app were made without a team, together with Claude Code' },
  ],
  sections: [
    {
      title: 'First launch',
      blocks: [
        { type: 'text', text: ['If Void cannot find the vault, a quiz launches instead of slides. 13 questions about work, projects and people fill the vault and explain how Void works'] },
        {
          type: 'notes',
          notes: [
            { value: '94%', text: 'task success among those who skipped the tutorial slides. NN/g study, 70 people' },
            { value: '91%', text: 'among those who read them. The tutorial did not speed up work, and the tasks felt harder' },
          ],
        },
        { type: 'image', image: 'quiz', variant: 'window' },
      ],
    },
    {
      title: 'Call translation',
      blocks: [
        { type: 'text', text: ['Void listens to system audio and translates only the other person. The window does not appear in screen sharing, so colleagues do not see it'] },
        { type: 'image', image: 'translate', variant: 'window' },
      ],
    },
    {
      title: 'Auto reply',
      blocks: [
        { type: 'text', text: ['On a hotkey, Void suggests an answer in English with a translation. If the notes lack a detail, an ellipsis stands in its place: you type the missing part into it, and on Enter the answer is translated right away. If there is no data at all, Void says it does not know'] },
        { type: 'image', image: 'answer', variant: 'window' },
      ],
    },
    {
      title: 'Vault',
      blocks: [
        { type: 'text', text: ['Void\'s memory is built as a vault, not as one context file that quickly gets cluttered. start.md leads to the section indexes, and every note holds one topic'] },
        { type: 'image', image: 'vault', variant: 'solid' },
      ],
    },
    {
      title: 'Choosing the stack',
      blocks: [
        { type: 'text', text: ['I compared audio sources, speech recognition, translation time and cost. The stack was chosen by measurements'] },
        {
          type: 'notes',
          variant: 'compact',
          notes: [
            { value: '$0.29', text: 'per hour of speech recognition in Deepgram Nova-3' },
            { value: '$0', text: 'on top of the Claude subscription, tokens are not paid separately' },
            { value: '2 models', text: 'Haiku for translation speed, Sonnet for building the context' },
          ],
        },
      ],
    },
    {
      title: 'How it works',
      blocks: [
        { type: 'text', text: ['Recognition and translation run in parallel, so the translation of a phrase appears while the other person is saying the next one. To avoid waiting for Claude to start, 4 warmed-up processes run for the duration of the call'] },
        { type: 'image', image: 'architecture', variant: 'solid' },
      ],
    },
    {
      title: 'Result',
      blocks: [
        { type: 'text', text: ['After testing Void on work calls and on movies, I will build an .exe for friends'] },
      ],
    },
  ],
}
