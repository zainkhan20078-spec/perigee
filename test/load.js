'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

/** Runs a classic browser script and returns the named top-level bindings. */
module.exports = function load(file, names) {
  const path = join(__dirname, '..', 'src', file);
  const source = readFileSync(path, 'utf8');
  // Same realm as the tests, so deepStrictEqual works on returned arrays and objects.
  return vm.runInThisContext(`(() => {${source}\nreturn { ${names.join(', ')} };})()`, { filename: path });
};
