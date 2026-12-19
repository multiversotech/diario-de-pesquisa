/* Estado compartilhado entre os scripts. */

let entries = {}, sel = null, filter = 'todos', q = '', db = null, col = null, mode = 'loading', toastT = null, lastDel = null;
const timers = {}, busy = {}, again = {}, dirty = {};
const hot = window.claude?.hot;
