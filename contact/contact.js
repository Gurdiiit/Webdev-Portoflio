import { brief } from '../src/talk/index.js';
import { contactPage } from '../src/talk/page.js';

contactPage(document.querySelector('[data-talk-page]'), brief);
