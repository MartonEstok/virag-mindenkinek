import { initCart } from './cart';
import { initUI } from './ui';

initCart();
initUI();

// Motion is loaded after the content is interactive. On the first homepage visit the
// intro needs it straight away.
const loadMotion = () => import('./motion').then((m) => m.initMotion());
if (document.documentElement.classList.contains('js-intro')) loadMotion();
else if (document.readyState === 'complete') loadMotion();
else window.addEventListener('load', loadMotion, { once: true });
