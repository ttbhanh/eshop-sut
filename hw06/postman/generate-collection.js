const fs = require('fs');
const path = require('path');
const { buildApi2Folder } = require('./api2-checkout-builder');
const { buildApi3Folder } = require('./api3-coupons-builder');

const OUT_DIR = __dirname;
const DATA_DIR = path.join(OUT_DIR, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function makeRequest({
  name,
  method = 'POST',
  endpoint = '/api/register',
  body = null,
  rawBody = null,
  contentType = 'application/json',
  authBearerVar = null,
  testScript = [],
  preRequestScript = []
}) {
  const headers = [];
  if (contentType) {
    headers.push({ key: 'Content-Type', value: contentType });
  }
  if (authBearerVar) {
    headers.push({ key: 'Authorization', value: `Bearer {{${authBearerVar}}}` });
  }

  const req = {
    method,
    header: headers,
    url: {
      raw: `{{base_url}}${endpoint}`,
      host: ['{{base_url}}'],
      path: endpoint.replace(/^\//, '').split('/')
    }
  };

  if (rawBody !== null) {
    req.body = {
      mode: 'raw',
      raw: rawBody
    };
  } else if (body !== null) {
    req.body = {
      mode: 'raw',
      raw: JSON.stringify(body, null, 2),
      options: { raw: { language: 'json' } }
    };
  }

  const events = [];
  if (preRequestScript.length > 0) {
    events.push({
      listen: 'prerequest',
      script: { type: 'text/javascript', exec: preRequestScript }
    });
  }
  if (testScript.length > 0) {
    events.push({
      listen: 'test',
      script: { type: 'text/javascript', exec: testScript }
    });
  }

  const item = { name, request: req };
  if (events.length > 0) item.event = events;
  return item;
}

const expectStatus = (code, label) => [
  `pm.test("${label || `Status code is ${code}`}", function () {`,
  `    pm.response.to.have.status(${code});`,
  `});`
];

const expectOneOfStatuses = (codes, label) => [
  `pm.test("${label || `Status code is one of [${codes.join(', ')}]`}", function () {`,
  `    pm.expect(pm.response.code).to.be.oneOf([${codes.join(', ')}]);`,
  `});`
];

const expectRegister200 = (tcId) => [
  `pm.test("${tcId}: Status is 200 OK (per api_specification.md)", function () {`,
  `    pm.response.to.have.status(200);`,
  `});`,
  `pm.test("${tcId}: Response has message string and integer id >= 1", function () {`,
  `    const json = pm.response.json();`,
  `    pm.expect(json).to.have.property("message").that.is.a("string").and.not.empty;`,
  `    pm.expect(json).to.have.property("id").that.is.a("number").and.at.least(1);`,
  `});`
];

const expect400Validation = (tcId, reason) => [
  `pm.test("${tcId}: Rejects invalid input with 400 (${reason})", function () {`,
  `    pm.response.to.have.status(400);`,
  `});`,
  `pm.test("${tcId}: Does not crash with 500", function () {`,
  `    pm.expect(pm.response.code).to.not.eql(500);`,
  `});`
];

const expectDuplicateReject = (tcId) => [
  `pm.test("${tcId}: Rejects duplicate email with 400 or 409", function () {`,
  `    pm.expect(pm.response.code).to.be.oneOf([400, 409]);`,
  `});`
];

const expectNoSqlError = (tcId) => [
  `pm.test("${tcId}: No 500 or SQLite error disclosure", function () {`,
  `    pm.expect(pm.response.code).to.not.eql(500);`,
  `    const text = pm.response.text();`,
  `    pm.expect(text).to.not.match(/SQLITE_ERROR|syntax error|SELECT |INSERT /i);`,
  `});`
];

const str255 = 'A'.repeat(255);
const str256 = 'A'.repeat(256);
const pass10000 = 'Aa1!' + 'x'.repeat(9996);
const pass10000Diff = 'Aa1!' + 'x'.repeat(9995) + 'y';
const emailLocal65 = 'a'.repeat(65) + '_{{run_ts}}@domain.com';
const emailTotal255 = 'e'.repeat(220) + '_{{run_ts}}@domain.com';

// ==========================================
// FOLDER 1: Domain Partitions & BVA (TC_REG_01 - TC_REG_28)
// ==========================================
const folderDomain = {
  name: '01 - Domain Partitions & BVA (TC_REG_01 - TC_REG_28)',
  item: [
    makeRequest({
      name: 'TC_REG_01 - Valid standard registration',
      body: { name: 'Nguyen Van A', email: 'dp01_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_01')
    }),
    makeRequest({
      name: 'TC_REG_02 - Valid BVA 8-char password & Vietnamese name',
      body: { name: 'Nguyễn Văn An', email: 'dp02_{{run_ts}}@domain.com', password: 'Abcdef1!' },
      testScript: expectRegister200('TC_REG_02')
    }),
    makeRequest({
      name: 'TC_REG_03 - Valid BVA 1-char name & subdomain/plus email',
      body: { name: 'A', email: 'user.test+03_{{run_ts}}@mail.domain.vn', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_03')
    }),
    makeRequest({
      name: 'TC_REG_04 - Valid password with other allowed special chars (@$&)',
      body: { name: 'Nguyen Van B', email: 'dp04_{{run_ts}}@domain.com', password: 'Pass1234@$&' },
      testScript: expectRegister200('TC_REG_04')
    }),
    makeRequest({
      name: 'TC_REG_05 - Valid long name (255 chars)',
      body: { name: str255, email: 'dp05_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_05')
    }),
    makeRequest({
      name: 'TC_REG_06 - Missing name field',
      body: { email: 'dp06_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_06', 'missing name')
    }),
    makeRequest({
      name: 'TC_REG_07 - Empty name string',
      body: { name: '', email: 'dp07_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_07', 'empty name')
    }),
    makeRequest({
      name: 'TC_REG_08 - Whitespace-only name',
      body: { name: '   ', email: 'dp08_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_08', 'whitespace name')
    }),
    makeRequest({
      name: 'TC_REG_09 - Wrong data type for name (number 12345)',
      body: { name: 12345, email: 'dp09_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_09', 'non-string name')
    }),
    makeRequest({
      name: 'TC_REG_10 [Step 1] - Name 256 chars (Audited: unlimited per README FR-01)',
      body: { name: str256, email: 'dp10_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_10')
    }),
    makeRequest({
      name: 'TC_REG_10 [Step 2] - Login to verify 256-char name preserved',
      endpoint: '/api/login',
      body: { email: 'dp10_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_10 Verify: Login succeeds and preserves 256-char name", function () {`,
        `    pm.response.to.have.status(200);`,
        `    const json = pm.response.json();`,
        `    pm.expect(json.user.name).to.have.lengthOf(256);`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_11 - Missing email field',
      body: { name: 'Nguyen Van A', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_11', 'missing email')
    }),
    makeRequest({
      name: 'TC_REG_12 - Empty email string',
      body: { name: 'Nguyen Van A', email: '', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_12', 'empty email')
    }),
    makeRequest({
      name: 'TC_REG_13 - Null email value',
      body: { name: 'Nguyen Van A', email: null, password: 'Password123!' },
      testScript: expect400Validation('TC_REG_13', 'null email')
    }),
    makeRequest({
      name: 'TC_REG_14 - Email missing @ symbol',
      body: { name: 'Nguyen Van A', email: 'userdomain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_14', 'email missing @')
    }),
    makeRequest({
      name: 'TC_REG_15 - Email missing local-part',
      body: { name: 'Nguyen Van A', email: '@domain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_15', 'email missing local-part')
    }),
    makeRequest({
      name: 'TC_REG_16 - Email missing TLD (user@domain)',
      body: { name: 'Nguyen Van A', email: 'user@domain', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_16', 'email missing TLD')
    }),
    makeRequest({
      name: 'TC_REG_17 - Email containing whitespace',
      body: { name: 'Nguyen Van A', email: 'user name@domain.com', password: 'Password123!' },
      testScript: expect400Validation('TC_REG_17', 'email with whitespace')
    }),
    makeRequest({
      name: 'TC_REG_18 - Missing password field',
      body: { name: 'Nguyen Van A', email: 'dp18_{{run_ts}}@domain.com' },
      testScript: expect400Validation('TC_REG_18', 'missing password')
    }),
    makeRequest({
      name: 'TC_REG_19 - Empty password string',
      body: { name: 'Nguyen Van A', email: 'dp19_{{run_ts}}@domain.com', password: '' },
      testScript: expect400Validation('TC_REG_19', 'empty password')
    }),
    makeRequest({
      name: 'TC_REG_20 - Wrong data type for password (number 12345678)',
      body: { name: 'Nguyen Van A', email: 'dp20_{{run_ts}}@domain.com', password: 12345678 },
      testScript: expect400Validation('TC_REG_20', 'non-string password')
    }),
    makeRequest({
      name: 'TC_REG_21 - BVA Password 7 chars (below min 8)',
      body: { name: 'Nguyen Van A', email: 'dp21_{{run_ts}}@domain.com', password: 'Abcde1!' },
      testScript: expect400Validation('TC_REG_21', 'password length 7 < 8')
    }),
    makeRequest({
      name: 'TC_REG_22 - Password missing uppercase letter',
      body: { name: 'Nguyen Van A', email: 'dp22_{{run_ts}}@domain.com', password: 'abcdef1!' },
      testScript: expect400Validation('TC_REG_22', 'missing uppercase')
    }),
    makeRequest({
      name: 'TC_REG_23 - Password missing lowercase letter',
      body: { name: 'Nguyen Van A', email: 'dp23_{{run_ts}}@domain.com', password: 'ABCDEF1!' },
      testScript: expect400Validation('TC_REG_23', 'missing lowercase')
    }),
    makeRequest({
      name: 'TC_REG_24 - Password missing digit',
      body: { name: 'Nguyen Van A', email: 'dp24_{{run_ts}}@domain.com', password: 'Abcdefg!' },
      testScript: expect400Validation('TC_REG_24', 'missing digit')
    }),
    makeRequest({
      name: 'TC_REG_25 - Password missing special character',
      body: { name: 'Nguyen Van A', email: 'dp25_{{run_ts}}@domain.com', password: 'Abcdef12' },
      testScript: expect400Validation('TC_REG_25', 'missing special char')
    }),
    makeRequest({
      name: 'TC_REG_26 - Password with # outside @$!%*?& (Audited per README FR-01)',
      body: { name: 'Nguyen Van A', email: 'dp26_{{run_ts}}@domain.com', password: 'Abcdef1#' },
      testScript: expect400Validation('TC_REG_26', 'special char # outside @$!%*?&')
    }),
    makeRequest({
      name: 'TC_REG_27 - Empty JSON body {}',
      body: {},
      testScript: expect400Validation('TC_REG_27', 'empty JSON object')
    }),
    makeRequest({
      name: 'TC_REG_28 - Malformed JSON payload',
      rawBody: '{"name": "A",',
      testScript: expect400Validation('TC_REG_28', 'malformed JSON')
    })
  ]
};

// ==========================================
// FOLDER 2: State Transitions (TC_REG_29 - TC_REG_36)
// ==========================================
const folderState = {
  name: '02 - State Transitions (TC_REG_29 - TC_REG_36)',
  item: [
    makeRequest({
      name: 'TC_REG_29 - Unregistered -> Registered transition',
      body: { name: 'ST User 01', email: 'st01_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_29')
    }),
    makeRequest({
      name: 'TC_REG_30 [Step 1] - Register user for immediate login verification',
      body: { name: 'ST User 02', email: 'st02_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_30 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_30 [Step 2] - Post-condition Login immediately via /api/login',
      endpoint: '/api/login',
      body: { email: 'st02_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_30 [Step 2]: Newly registered user can login (200) with role='user'", function () {`,
        `    pm.response.to.have.status(200);`,
        `    const json = pm.response.json();`,
        `    pm.expect(json).to.have.property("token").that.is.a("string").and.not.empty;`,
        `    pm.expect(json.user.role).to.eql("user");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_31 [Step 1] - Duplicate seed user (test@eshop.com) rejected',
      body: { name: 'Fake Test', email: '{{test_email}}', password: 'NewPassword99!' },
      testScript: expectDuplicateReject('TC_REG_31 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_31 [Step 2] - Original seed user password not overwritten',
      endpoint: '/api/login',
      body: { email: '{{test_email}}', password: '{{test_password}}' },
      testScript: expectStatus(200, 'TC_REG_31 [Step 2]: Original test@eshop.com still logs in with original password')
    }),
    makeRequest({
      name: 'TC_REG_32 - Duplicate seed admin (admin@eshop.com) rejected',
      body: { name: 'Fake Admin', email: '{{admin_email}}', password: 'NewPassword99!' },
      testScript: expectDuplicateReject('TC_REG_32')
    }),
    makeRequest({
      name: 'TC_REG_33 [Step 1] - Register fresh email (1st attempt)',
      body: { name: 'ST User 05', email: 'st05_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_33 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_33 [Step 2] - Register same email again (2nd attempt rejected)',
      body: { name: 'ST User 05 Dup', email: 'st05_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectDuplicateReject('TC_REG_33 [Step 2]')
    }),
    makeRequest({
      name: 'TC_REG_34 [Step 1] - Register lowercase email',
      body: { name: 'ST User 06', email: 'st06_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_34 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_34 [Step 2] - Register uppercase duplicate email rejected',
      body: { name: 'ST User 06 Upper', email: 'ST06_{{run_ts}}@DOMAIN.COM', password: 'Password123!' },
      testScript: expectDuplicateReject('TC_REG_34 [Step 2]')
    }),
    makeRequest({
      name: 'TC_REG_35 [Step 1] - Failed registration with weak password',
      body: { name: 'ST User 07', email: 'st07_{{run_ts}}@domain.com', password: '123' },
      testScript: expect400Validation('TC_REG_35 [Step 1]', 'weak password rejected')
    }),
    makeRequest({
      name: 'TC_REG_35 [Step 2] - Retry same email with strong password succeeds',
      body: { name: 'ST User 07', email: 'st07_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_35 [Step 2]')
    }),
    makeRequest({
      name: 'TC_REG_36 - Whitespace-padded duplicate email (" test@eshop.com ") rejected',
      body: { name: 'Trim Check', email: ' test@eshop.com ', password: 'Password123!' },
      testScript: expectDuplicateReject('TC_REG_36')
    })
  ]
};

// ==========================================
// FOLDER 3: Security SEC-01 - SEC-07 (TC_REG_37 - TC_REG_46)
// ==========================================
const folderSecurity = {
  name: '03 - Security SEC-01 to SEC-07 (TC_REG_37 - TC_REG_46)',
  item: [
    makeRequest({
      name: 'TC_REG_37 - SEC-01: Register response does not expose password',
      body: { name: 'Sec 01', email: 'sec01_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        ...expectRegister200('TC_REG_37'),
        `pm.test("TC_REG_37: Response does not contain password key or plaintext value", function () {`,
        `    const json = pm.response.json();`,
        `    pm.expect(json).to.not.have.property("password");`,
        `    pm.expect(pm.response.text()).to.not.include("Password123!");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_38 [Step 1] - SEC-01: Register user for confidentiality check',
      body: { name: 'Sec 02', email: 'sec02_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_38 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_38 [Step 2] - SEC-01: Login does not expose password',
      endpoint: '/api/login',
      body: { email: 'sec02_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_38 [Step 2]: Login succeeds and does not expose password", function () {`,
        `    pm.response.to.have.status(200);`,
        `    const json = pm.response.json();`,
        `    pm.collectionVariables.set("sec02_token", json.token || "");`,
        `    pm.expect(json.user || {}).to.not.have.property("password");`,
        `    pm.expect(pm.response.text()).to.not.include("Password123!");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_38 [Step 3] - SEC-01: GET /api/users/me does not expose password',
      method: 'GET',
      endpoint: '/api/users/me',
      contentType: null,
      authBearerVar: 'sec02_token',
      testScript: [
        `pm.test("TC_REG_38 [Step 3]: Profile response does not expose password", function () {`,
        `    pm.response.to.have.status(200);`,
        `    const json = pm.response.json();`,
        `    pm.expect(json).to.not.have.property("password");`,
        `    pm.expect(pm.response.text()).to.not.include("Password123!");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_39 [Step 1] - SEC-03/SEC-06: Mass assignment role="admin"',
      body: { name: 'Attacker', email: 'sec03_{{run_ts}}@domain.com', password: 'Password123!', role: 'admin' },
      testScript: [
        `pm.test("TC_REG_39 [Step 1]: Either rejects (400) or accepts safely (200)", function () {`,
        `    pm.expect(pm.response.code).to.be.oneOf([200, 400]);`,
        `    pm.collectionVariables.set("sec03_created", pm.response.code === 200 ? "true" : "false");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_39 [Step 2] - Verify role is NOT admin via /api/login',
      endpoint: '/api/login',
      body: { email: 'sec03_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `if (pm.collectionVariables.get("sec03_created") === "true") {`,
        `    pm.test("TC_REG_39 [Step 2]: Registered user role must remain 'user', NOT 'admin'", function () {`,
        `        pm.response.to.have.status(200);`,
        `        const json = pm.response.json();`,
        `        pm.collectionVariables.set("sec03_token", json.token || "");`,
        `        pm.expect(json.user.role).to.eql("user");`,
        `    });`,
        `} else {`,
        `    pm.test("TC_REG_39 [Step 2]: Account was rejected at Step 1", function () { pm.expect(true).to.be.true; });`,
        `}`
      ]
    }),
    makeRequest({
      name: 'TC_REG_39 [Step 3] - Verify token cannot access GET /api/admin/users',
      method: 'GET',
      endpoint: '/api/admin/users',
      contentType: null,
      authBearerVar: 'sec03_token',
      testScript: [
        `pm.test("TC_REG_39 [Step 3]: Normal/mass-assigned user blocked from admin endpoint (401/403)", function () {`,
        `    pm.expect(pm.response.code).to.be.oneOf([401, 403]);`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_40 [Step 1] - Mass assignment id=1 & login_attempts=5',
      body: { id: 1, name: 'Overwrite', email: 'sec04_{{run_ts}}@domain.com', password: 'Password123!', login_attempts: 5 },
      testScript: [
        `pm.test("TC_REG_40 [Step 1]: Rejects (400) or creates new id > 1", function () {`,
        `    pm.expect(pm.response.code).to.be.oneOf([200, 400]);`,
        `    if (pm.response.code === 200) {`,
        `        pm.expect(pm.response.json().id).to.be.above(1);`,
        `    }`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_40 [Step 2] - Audited Verify: Login works without lockout',
      endpoint: '/api/login',
      body: { email: 'sec04_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_40 [Step 2]: Login succeeds (login_attempts not overwritten)", function () {`,
        `    pm.response.to.have.status(200);`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_41 - SEC-05: SQL Injection in email',
      body: { name: 'SQLi Email', email: "' OR 1=1 --@domain.com", password: 'Password123!' },
      testScript: [
        ...expect400Validation('TC_REG_41', 'SQLi payload in email rejected'),
        ...expectNoSqlError('TC_REG_41')
      ]
    }),
    makeRequest({
      name: 'TC_REG_42 [Step 1] - SEC-05: SQL Injection in name (DROP TABLE users)',
      body: { name: "Robert'); DROP TABLE users; --", email: 'sec06_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectNoSqlError('TC_REG_42 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_42 [Step 2] - Verify users table intact via seed login',
      endpoint: '/api/login',
      body: { email: '{{test_email}}', password: '{{test_password}}' },
      testScript: expectStatus(200, 'TC_REG_42 [Step 2]: users table intact (test@eshop.com logs in)')
    }),
    makeRequest({
      name: 'TC_REG_43 - SEC-05: SQL Injection in password',
      body: { name: 'SQLi Pass', email: 'sec07_{{run_ts}}@domain.com', password: "Pass1234!' OR '1'='1" },
      testScript: expectNoSqlError('TC_REG_43')
    }),
    makeRequest({
      name: 'TC_REG_44 [Step 1] - SEC-04: Stored XSS payload in name',
      body: { name: "<script>alert('XSS')</script>", email: 'sec08_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_44 [Step 1]: Does not crash with 500", function () {`,
        `    pm.expect(pm.response.code).to.not.eql(500);`,
        `    pm.collectionVariables.set("sec08_created", pm.response.code === 200 ? "true" : "false");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_44 [Step 2] - Login to inspect stored XSS payload',
      endpoint: '/api/login',
      body: { email: 'sec08_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `if (pm.collectionVariables.get("sec08_created") === "true") {`,
        `    pm.collectionVariables.set("sec08_token", pm.response.json().token || "");`,
        `}`
      ]
    }),
    makeRequest({
      name: 'TC_REG_44 [Step 3] - Verify /api/users/me does not return raw <script> tag unsanitized',
      method: 'GET',
      endpoint: '/api/users/me',
      contentType: null,
      authBearerVar: 'sec08_token',
      testScript: [
        `if (pm.collectionVariables.get("sec08_created") === "true") {`,
        `    pm.test("TC_REG_44 [Step 3]: Name should be sanitized/escaped (not raw <script>)", function () {`,
        `        const json = pm.response.json();`,
        `        pm.expect(json.name || "").to.not.include("<script>");`,
        `    });`,
        `} else {`,
        `    pm.test("TC_REG_44 [Step 3]: XSS payload rejected at register", function () { pm.expect(true).to.be.true; });`,
        `}`
      ]
    }),
    makeRequest({
      name: 'TC_REG_45 - Object/Type Injection ($ne) & no stack trace',
      body: { name: 'ObjInj', email: { '$ne': '' }, password: { '$ne': '' } },
      testScript: [
        ...expect400Validation('TC_REG_45', 'object injection rejected'),
        `pm.test("TC_REG_45: No stack trace or server path leaked", function () {`,
        `    pm.expect(pm.response.text()).to.not.match(/at\\s+\\S+\\s+\\(|node_modules|server\\.js/i);`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_46 - Wrong Content-Type (text/plain)',
      contentType: 'text/plain',
      rawBody: '{"name":"PlainText","email":"sec10_{{run_ts}}@domain.com","password":"Password123!"}',
      testScript: expectOneOfStatuses([400, 415], 'TC_REG_46: Rejects text/plain with 400 or 415')
    })
  ]
};

// ==========================================
// FOLDER 4: Schema Validation (TC_REG_47 - TC_REG_50)
// ==========================================
const folderSchema = {
  name: '04 - Schema Validation (TC_REG_47 - TC_REG_50)',
  item: [
    makeRequest({
      name: 'TC_REG_47 - Audited Success JSON Schema (200 OK)',
      body: { name: 'Schema User', email: 'sc01_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_47: Status 200 & Content-Type application/json", function () {`,
        `    pm.response.to.have.status(200);`,
        `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
        `});`,
        `pm.test("TC_REG_47: Response matches Audited JSON Schema & omits sensitive fields", function () {`,
        `    const schema = {`,
        `        type: "object",`,
        `        required: ["message", "id"],`,
        `        properties: {`,
        `            message: { type: "string", minLength: 1 },`,
        `            id: { type: "integer", minimum: 1 }`,
        `        }`,
        `    };`,
        `    pm.response.to.have.jsonSchema(schema);`,
        `    const json = pm.response.json();`,
        `    ["password", "reset_token", "login_attempts", "locked_until"].forEach(k => {`,
        `        pm.expect(json).to.not.have.property(k);`,
        `    });`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_48 - Validation Error JSON Schema (400)',
      body: { email: 'sc02@domain.com' },
      testScript: [
        `pm.test("TC_REG_48: Status 400 & JSON error object with error/message string", function () {`,
        `    pm.response.to.have.status(400);`,
        `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
        `    const json = pm.response.json();`,
        `    pm.expect(json).to.be.an("object");`,
        `    const msg = json.error || json.message;`,
        `    pm.expect(msg).to.be.a("string").and.not.empty;`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_49 - Duplicate Conflict Error JSON Schema (400/409)',
      body: { name: 'Dup Schema', email: '{{test_email}}', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_49: Status 400/409, JSON error string, and no id leaked", function () {`,
        `    pm.expect(pm.response.code).to.be.oneOf([400, 409]);`,
        `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
        `    const json = pm.response.json();`,
        `    pm.expect(json.error || json.message).to.be.a("string").and.not.empty;`,
        `    pm.expect(json).to.not.have.property("id");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_50 - X-Student-Id header compatibility & schema',
      body: { name: 'Student Header Check', email: 'sc04_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_50: X-Student-Id header sent with value 23120183", function () {`,
        `    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183");`,
        `});`,
        ...expectRegister200('TC_REG_50')
      ]
    })
  ]
};

// ==========================================
// FOLDER 5: Extended Human Test Cases (TC_REG_51 - TC_REG_56)
// ==========================================
const folderExtended = {
  name: '05 - Extended Human Test Cases (TC_REG_51 - TC_REG_56)',
  item: [
    makeRequest({
      name: 'TC_REG_51 [Step 1] - Very long password (10,000 chars)',
      body: { name: 'Nguyen Van C', email: 'ext51_{{run_ts}}@domain.com', password: pass10000 },
      testScript: [
        ...expectRegister200('TC_REG_51 [Step 1]'),
        `pm.test("TC_REG_51 [Step 1]: Responds within 3000ms (no DoS hang)", function () {`,
        `    pm.expect(pm.response.responseTime).to.be.below(3000);`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_51 [Step 2] - Login with exact 10,000-char password succeeds',
      endpoint: '/api/login',
      body: { email: 'ext51_{{run_ts}}@domain.com', password: pass10000 },
      testScript: expectStatus(200, 'TC_REG_51 [Step 2]: Login succeeds with exact 10,000-char password')
    }),
    makeRequest({
      name: 'TC_REG_51 [Step 3] - Login with char #10000 altered must fail (no 72-byte truncation)',
      endpoint: '/api/login',
      body: { email: 'ext51_{{run_ts}}@domain.com', password: pass10000Diff },
      testScript: expectOneOfStatuses([400, 401], 'TC_REG_51 [Step 3]: Altered tail char must fail login')
    }),
    makeRequest({
      name: 'TC_REG_52A - Long email (65-char local-part, valid format per README unlimited)',
      body: { name: 'Long Email A', email: emailLocal65, password: 'Password123!' },
      testScript: expectRegister200('TC_REG_52A')
    }),
    makeRequest({
      name: 'TC_REG_52B - Long email (total > 254 chars, valid format per README unlimited)',
      body: { name: 'Long Email B', email: emailTotal255, password: 'Password123!' },
      testScript: expectRegister200('TC_REG_52B')
    }),
    makeRequest({
      name: 'TC_REG_53A - Mismatched confirmPassword rejected per README FR-01',
      body: { name: 'Confirm Check A', email: 'ext53a_{{run_ts}}@domain.com', password: 'Password123!', confirmPassword: 'Different123!' },
      testScript: expect400Validation('TC_REG_53A', 'confirmPassword mismatch per README FR-01')
    }),
    makeRequest({
      name: 'TC_REG_53B - Matching confirmPassword succeeds',
      body: { name: 'Confirm Check B', email: 'ext53b_{{run_ts}}@domain.com', password: 'Password123!', confirmPassword: 'Password123!' },
      testScript: expectRegister200('TC_REG_53B')
    }),
    makeRequest({
      name: 'TC_REG_54 [Step 1] - Mass assignment locked_until (2099) & role="ADMIN"',
      body: { name: 'Ext54 User', email: 'ext54_{{run_ts}}@domain.com', password: 'Password123!', locked_until: '2099-01-01T00:00:00Z', role: 'ADMIN' },
      testScript: expectOneOfStatuses([200, 400], 'TC_REG_54 [Step 1]: Rejects or ignores internal fields')
    }),
    makeRequest({
      name: 'TC_REG_54 [Step 2] - Login immediately (not locked & role="user")',
      endpoint: '/api/login',
      body: { email: 'ext54_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_54 [Step 2]: Login succeeds (not locked) and role is 'user'", function () {`,
        `    pm.response.to.have.status(200);`,
        `    const json = pm.response.json();`,
        `    pm.collectionVariables.set("ext54_token", json.token || "");`,
        `    pm.expect(json.user.role).to.eql("user");`,
        `});`
      ]
    }),
    makeRequest({
      name: 'TC_REG_54 [Step 3] - Verify token blocked from GET /api/admin/users',
      method: 'GET',
      endpoint: '/api/admin/users',
      contentType: null,
      authBearerVar: 'ext54_token',
      testScript: expectOneOfStatuses([401, 403], 'TC_REG_54 [Step 3]: Cannot access admin endpoint')
    }),
    makeRequest({
      name: 'TC_REG_55A - Non-object JSON body: Array []',
      rawBody: '[]',
      testScript: expect400Validation('TC_REG_55A', 'JSON array body')
    }),
    makeRequest({
      name: 'TC_REG_55B - Non-object JSON body: String "hello"',
      rawBody: '"hello"',
      testScript: expect400Validation('TC_REG_55B', 'JSON string body')
    }),
    makeRequest({
      name: 'TC_REG_55C - Non-object JSON body: null',
      rawBody: 'null',
      testScript: expect400Validation('TC_REG_55C', 'JSON null body')
    }),
    makeRequest({
      name: 'TC_REG_55D - Non-object JSON body: Number 123',
      rawBody: '123',
      testScript: expect400Validation('TC_REG_55D', 'JSON number body')
    }),
    makeRequest({
      name: 'TC_REG_56 [Step 1] - Setup fresh user for cross-FR lockout test',
      body: { name: 'Lock User 56', email: 'ext56_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: expectRegister200('TC_REG_56 [Step 1]')
    }),
    makeRequest({
      name: 'TC_REG_56 [Step 2] - Wrong login attempt #1',
      endpoint: '/api/login',
      body: { email: 'ext56_{{run_ts}}@domain.com', password: 'WrongPassword1!' },
      testScript: expectOneOfStatuses([400, 401], 'TC_REG_56 [Step 2]: Failed login #1')
    }),
    makeRequest({
      name: 'TC_REG_56 [Step 3] - Wrong login attempt #2',
      endpoint: '/api/login',
      body: { email: 'ext56_{{run_ts}}@domain.com', password: 'WrongPassword2!' },
      testScript: expectOneOfStatuses([400, 401], 'TC_REG_56 [Step 3]: Failed login #2')
    }),
    makeRequest({
      name: 'TC_REG_56 [Step 4] - Wrong login attempt #3 (triggers 30s lock per FR-02)',
      endpoint: '/api/login',
      body: { email: 'ext56_{{run_ts}}@domain.com', password: 'WrongPassword3!' },
      testScript: expectOneOfStatuses([400, 401, 403, 429], 'TC_REG_56 [Step 4]: Failed login #3 triggers lock')
    }),
    makeRequest({
      name: 'TC_REG_56 [Step 5] - Duplicate register on locked email must reject',
      body: { name: 'Hijack Lock', email: 'ext56_{{run_ts}}@domain.com', password: 'NewPassword123!' },
      testScript: expectDuplicateReject('TC_REG_56 [Step 5]')
    }),
    makeRequest({
      name: 'TC_REG_56 [Step 6] - Locked user still locked on immediate valid login',
      endpoint: '/api/login',
      body: { email: 'ext56_{{run_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        `pm.test("TC_REG_56 [Step 6]: Account must STILL be locked (not 200)", function () {`,
        `    pm.expect(pm.response.code).to.be.oneOf([401, 403, 429]);`,
        `});`
      ]
    })
  ]
};

const masterCollection = {
  info: {
    _postman_id: 'eshop-hw06-23120183-master',
    name: 'EShop HW06 API Testing (23120183)',
    description: 'Comprehensive API Test Suite for HW06 (Student ID: 23120183) covering Pool A (POST /api/register), Pool B (POST /api/checkout), Pool C (POST /api/admin/coupons).',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  event: [
    {
      listen: 'prerequest',
      script: {
        type: 'text/javascript',
        exec: [
          'const studentId = pm.environment.get("student_id") || "23120183";',
          'pm.request.headers.upsert({ key: "X-Student-Id", value: studentId });',
          'if (!pm.collectionVariables.get("run_ts")) {',
          '    pm.collectionVariables.set("run_ts", Date.now().toString());',
          '}',
          'console.log("[Pre-request] X-Student-Id:", studentId, "|", pm.info.requestName, "->", pm.request.method, pm.request.url.toString());'
        ]
      }
    },
    {
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [
          'pm.test("[Global] X-Student-Id header attached (23120183)", function () {',
          '    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183");',
          '});'
        ]
      }
    }
  ],
  variable: [
    { key: 'run_ts', value: '' },
    { key: 'sec02_token', value: '' },
    { key: 'sec03_created', value: '' },
    { key: 'sec03_token', value: '' },
    { key: 'sec08_created', value: '' },
    { key: 'sec08_token', value: '' },
    { key: 'ext54_token', value: '' },
    { key: 'chk_admin_token', value: '' },
    { key: 'chk_token', value: '' },
    { key: 'chk_uid', value: '' },
    { key: 'chk_last_status', value: '' },
    { key: 'chk26_oid', value: '' },
    { key: 'chk27a_oid', value: '' },
    { key: 'chk27b_oid', value: '' },
    { key: 'chk29a_token', value: '' },
    { key: 'chk29a_uid', value: '' },
    { key: 'chk29b_token', value: '' },
    { key: 'chk29b_uid', value: '' },
    { key: 'chk37_status', value: '' },
    { key: 'chk38_status', value: '' },
    { key: 'chk39a_token', value: '' },
    { key: 'chk39a_uid', value: '' },
    { key: 'chk39b_token', value: '' },
    { key: 'chk39b_uid', value: '' },
    { key: 'chk39_oid', value: '' },
    { key: 'chk40_status', value: '' },
    { key: 'chk48_pid', value: '' },
    { key: 'chk49_pid', value: '' }
  ],
  item: [
    {
      name: 'API 1 - POST /api/register (FR-01)',
      item: [folderDomain, folderState, folderSecurity, folderSchema, folderExtended]
    },
    buildApi2Folder(),
    buildApi3Folder()
  ]
};

fs.writeFileSync(
  path.join(OUT_DIR, 'eshop-hw06-23120183.postman_collection.json'),
  JSON.stringify(masterCollection, null, 2),
  'utf8'
);

// ==========================================
// DATA-DRIVEN COLLECTION & CSV DATA FILE (Postman Feature Showcase)
// ==========================================
const csvRows = [
  'case_id,name,email,password,expected_status',
  'DD_REG_01,Nguyen Van DD1,dd01_{{dd_ts}}@domain.com,Password123!,200',
  'DD_REG_02,Nguyễn Thị B,dd02_{{dd_ts}}@domain.com,Abcdef1!,200',
  'DD_REG_03,,dd03_{{dd_ts}}@domain.com,Password123!,400',
  'DD_REG_04,Invalid Email,not-an-email,Password123!,400',
  'DD_REG_05,Short Pass,dd05_{{dd_ts}}@domain.com,Abcde1!,400',
  'DD_REG_06,No Upper,dd06_{{dd_ts}}@domain.com,abcdef1!,400',
  'DD_REG_07,No Digit,dd07_{{dd_ts}}@domain.com,Abcdefg!,400',
  'DD_REG_08,No Special,dd08_{{dd_ts}}@domain.com,Abcdef12,400'
];
fs.writeFileSync(path.join(DATA_DIR, 'api1-register-data.csv'), csvRows.join('\n') + '\n', 'utf8');

const dataDrivenCollection = {
  info: {
    _postman_id: 'eshop-hw06-23120183-data-driven-api1',
    name: 'EShop HW06 Data-Driven Register (23120183)',
    description: 'Data-driven Collection Runner / Newman showcase using CSV data file for POST /api/register.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  event: [
    {
      listen: 'prerequest',
      script: {
        type: 'text/javascript',
        exec: [
          'const studentId = pm.environment.get("student_id") || "23120183";',
          'pm.request.headers.upsert({ key: "X-Student-Id", value: studentId });',
          'if (!pm.collectionVariables.get("dd_ts")) {',
          '    pm.collectionVariables.set("dd_ts", Date.now().toString());',
          '}',
          'const rawEmail = pm.iterationData.get("email") || "";',
          'pm.variables.set("resolved_email", rawEmail.replace("{{dd_ts}}", pm.collectionVariables.get("dd_ts")));',
          'console.log("[Data-Driven Pre-request] X-Student-Id:", studentId, "| Case:", pm.iterationData.get("case_id"));'
        ]
      }
    }
  ],
  variable: [{ key: 'dd_ts', value: '' }],
  item: [
    makeRequest({
      name: 'POST /api/register (Data-Driven Iteration)',
      body: {
        name: '{{name}}',
        email: '{{resolved_email}}',
        password: '{{password}}'
      },
      testScript: [
        'const caseId = pm.iterationData.get("case_id");',
        'const expectedStatus = Number(pm.iterationData.get("expected_status"));',
        'pm.test(`[${caseId}] X-Student-Id header is 23120183`, function () {',
        '    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183");',
        '});',
        'pm.test(`[${caseId}] Status code matches expected (${expectedStatus})`, function () {',
        '    pm.response.to.have.status(expectedStatus);',
        '});'
      ]
    })
  ]
};

fs.writeFileSync(
  path.join(OUT_DIR, 'eshop-data-driven-api1.postman_collection.json'),
  JSON.stringify(dataDrivenCollection, null, 2),
  'utf8'
);

// ==========================================
// DATA-DRIVEN COLLECTION & CSV FOR API 2 (POST /api/checkout)
// ==========================================
const csvApi2Rows = [
  'case_id,total_amount,shipping_address,expected_status',
  'DD_CHK_01,4000000,123 Le Loi Q1 TP.HCM,200',
  'DD_CHK_02,4000000,Số 227 Nguyễn Văn Cừ Q5,200',
  'DD_CHK_03,4000000,,400',
  'DD_CHK_04,4000000,   ,400',
  'DD_CHK_05,0,123 Le Loi,400',
  'DD_CHK_06,-50000,123 Le Loi,400'
];
fs.writeFileSync(path.join(DATA_DIR, 'api2-checkout-data.csv'), csvApi2Rows.join('\n') + '\n', 'utf8');

const dataDrivenApi2 = {
  info: {
    _postman_id: 'eshop-hw06-23120183-data-driven-api2',
    name: 'EShop HW06 Data-Driven Checkout (23120183)',
    description: 'Data-driven Collection Runner / Newman showcase using CSV data file for POST /api/checkout.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  event: [
    {
      listen: 'prerequest',
      script: {
        type: 'text/javascript',
        exec: [
          'const studentId = pm.environment.get("student_id") || "23120183";',
          'pm.request.headers.upsert({ key: "X-Student-Id", value: studentId });',
          'if (!pm.collectionVariables.get("dd2_ts")) { pm.collectionVariables.set("dd2_ts", Date.now().toString()); }',
          'pm.variables.set("dd2_email", `ddchk_${pm.info.iteration}_${pm.collectionVariables.get("dd2_ts")}@domain.com`);'
        ]
      }
    }
  ],
  variable: [{ key: 'dd2_ts', value: '' }, { key: 'dd2_token', value: '' }],
  item: [
    makeRequest({
      name: 'Setup 1 - Register DD Checkout User',
      body: { name: 'DD Checkout User', email: '{{dd2_email}}', password: 'Password123!' }
    }),
    makeRequest({
      name: 'Setup 2 - Login DD Checkout User',
      endpoint: '/api/login',
      body: { email: '{{dd2_email}}', password: 'Password123!' },
      testScript: ['pm.collectionVariables.set("dd2_token", pm.response.json().token || "");']
    }),
    makeRequest({
      name: 'Setup 3 - Add Keychron Q1 (4,000,000) to Cart',
      endpoint: '/api/cart',
      authBearerVar: 'dd2_token',
      body: { id: 5, name: 'Bàn phím cơ Keychron Q1', price: 4000000, quantity: 1 }
    }),
    makeRequest({
      name: 'POST /api/checkout (Data-Driven Iteration)',
      endpoint: '/api/checkout',
      authBearerVar: 'dd2_token',
      rawBody: '{"total_amount": {{total_amount}}, "shipping_address": "{{shipping_address}}"}',
      testScript: [
        'const caseId = pm.iterationData.get("case_id");',
        'const expectedStatus = Number(pm.iterationData.get("expected_status"));',
        'pm.test(`[${caseId}] X-Student-Id header is 23120183`, function () { pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183"); });',
        'pm.test(`[${caseId}] Status code matches expected (${expectedStatus})`, function () { pm.response.to.have.status(expectedStatus); });'
      ]
    })
  ]
};

fs.writeFileSync(
  path.join(OUT_DIR, 'eshop-data-driven-api2.postman_collection.json'),
  JSON.stringify(dataDrivenApi2, null, 2),
  'utf8'
);

console.log('Generated Postman collections and CSV data successfully.');
