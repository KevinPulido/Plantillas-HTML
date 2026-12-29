import { replayMissedInit } from './bootstrap.autoinit.js';
import * as bootstrap from './bootstrap.bundle.min.js';

window.bootstrap = bootstrap;

replayMissedInit();

window.dispatchEvent( new CustomEvent( 'bootstrap:ready', { detail: bootstrap } ) );
