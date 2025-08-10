/* @refresh reload */
import {hydrate, render} from 'solid-js/web';
import App from './app';

const root = document.getElementById('root');
console.log("rrrr", root);
(root?.hasChildNodes() ? hydrate : render)(() => <App/>, root!);