const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { test } = require('node:test');

const { runDetector } = require('../out/testSmellDetector.js');

test('maps Dependent Test to the caller, excluding recursion and helper calls', async () => {
  const fixture = path.join(__dirname, 'fixtures', 'dependent-test');
  const testFilePath = path.join(fixture, 'AccountTest.java');
  const result = await runDetector({
    applicationName: 'dependent-test-regression',
    jarPath: path.join(__dirname, '..', 'detector', 'tsdetect.jar'),
    javaPath: 'java',
    productionFilePath: path.join(fixture, 'Account.java'),
    testFilePath,
  });

  const findings = result.findings.filter(({ name }) => name === 'Dependent Test');
  assert.deepEqual(
    findings.map(({ scope, elementName }) => ({ scope, elementName })),
    [{ scope: 'method', elementName: 'testBalanceAfterDeposit' }],
  );

  const { startLine, startColumn, endLine, endColumn } = findings[0].location;
  const lines = (await readFile(testFilePath, 'utf8')).split(/\r?\n/);
  assert.equal(startLine, endLine);
  assert.match(lines[startLine - 1], /public void testBalanceAfterDeposit\(\)/);
  assert.equal(
    lines[startLine - 1].slice(startColumn - 1, endColumn - 1),
    'testBalanceAfterDeposit',
  );
});
