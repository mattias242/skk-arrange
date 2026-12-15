/* Laddar appens webbläsarskript i Node för tester. */
const path = require("node:path");
global.window = global.window || {};
require(path.join(__dirname, "../js/data.js"));
const Core = require(path.join(__dirname, "../js/core.js"));
const DATA = { ROLES: window.ROLES, TASKS: window.TASKS, LOGKINDS: window.LOGKINDS, QUICK: window.QUICK, CLUBS: window.CLUBS, KINDS: window.KINDS };
module.exports = { Core, DATA };
