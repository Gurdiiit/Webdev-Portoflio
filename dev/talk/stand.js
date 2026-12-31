import { setup, openTalk, brief } from '../../src/talk/index.js';
import { pressable } from '../../src/talk/motion.js';
const q = new URLSearchParams(location.search);
setup({ delivery: { kind: q.get('way') || 'preview' } });
document.querySelectorAll('.s-talk').forEach(pressable);
Object.assign(window, { openTalk, brief });
