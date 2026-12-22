import type { Command } from '../../commands.js'

export default {
  type: 'local-jsx',
  name: 'diff',
  description: 'View uncommitted changes and per-turn diffs',
  immediate: true,
  load: () => import('./diff.js'),
} satisfies Command
