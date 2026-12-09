function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function makeReq({
  name,
  method = 'POST',
  endpoint = '/api/admin/coupons',
  body = null,
  rawBody = null,
  contentType = 'application/json',
  authBearerVar = 'cpn_admin_token',
  rawAuthHeader = null,
  explicitStudentId = false,
  prerequestScript = [],
  testScript = []
}) {
  const headers = [];
  if (contentType) {
    headers.push({ key: 'Content-Type', value: contentType });
  }
  if (rawAuthHeader !== null) {
    headers.push({ key: 'Authorization', value: rawAuthHeader });
  } else if (authBearerVar) {
    headers.push({ key: 'Authorization', value: `Bearer {{${authBearerVar}}}` });
  }
  if (explicitStudentId) {
    headers.push({ key: 'X-Student-Id', value: '{{student_id}}' });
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
    req.body = { mode: 'raw', raw: rawBody };
  } else if (body !== null) {
    req.body = {
      mode: 'raw',
      raw: JSON.stringify(body, null, 2),
      options: { raw: { language: 'json' } }
    };
  }

  const events = [];
  if (prerequestScript.length > 0) {
    events.push({ listen: 'prerequest', script: { type: 'text/javascript', exec: prerequestScript } });
  }
  if (testScript.length > 0) {
    events.push({ listen: 'test', script: { type: 'text/javascript', exec: testScript } });
  }

  const item = { name, request: req };
  if (events.length > 0) {
    item.event = events;
  }
  return item;
}

function baseCoupon(code, overrides = {}) {
  return {
    code,
    type: 'percent',
    discount_value: 15,
    min_order_amount: 200000,
    expired_at: '2099-12-31',
    max_uses_per_user: 1,
    ...overrides
  };
}

function reject400Req(tcId, desc, body, overrides = {}) {
  return makeReq({
    name: `${tcId} - ${desc}`,
    body,
    ...overrides,
    testScript: [
      `pm.test(${JSON.stringify(`${tcId}: Rejected with 400 (no 500) - ${desc}`)}, function () {`,
      `    pm.response.to.have.status(400);`,
      `    pm.expect(pm.response.code).to.not.eql(500);`,
      `});`
    ]
  });
}

function buildApi3Folder() {
  const tamperedJwt = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({
    id: 1,
    email: 'admin@eshop.com',
    role: 'admin',
    exp: 9999999999
  })}.tamperedInvalidSig`;

  const algNoneJwt = `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({
    id: 1,
    email: 'admin@eshop.com',
    role: 'admin',
    exp: 9999999999
  })}.`;

  // Folder 0: Setup Admin, Seed User, Fresh User, Isolated User for TC_CPN_55, and Date vars
  const folderSetup = {
    name: '00 - Setup Tokens & Test Users (API 3)',
    item: [
      makeReq({
        name: 'API3 [Setup 1] - Login Admin & compute dynamic dates',
        endpoint: '/api/login',
        authBearerVar: null,
        body: { email: '{{admin_email}}', password: '{{admin_password}}' },
        testScript: [
          `pm.test("API3 Setup Admin login succeeds (200)", function () { pm.response.to.have.status(200); });`,
          `const json = pm.response.json();`,
          `pm.collectionVariables.set("cpn_admin_token", json.token || "");`,
          `pm.collectionVariables.set("cpn_admin_id", json.user && json.user.id ? String(json.user.id) : "1");`,
          `const now = new Date();`,
          'const fmt = (dt) => dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");',
          `const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);`,
          `pm.collectionVariables.set("cpn_today", fmt(now));`,
          `pm.collectionVariables.set("cpn_tomorrow", fmt(tomorrow));`
        ]
      }),
      makeReq({
        name: 'API3 [Setup 2] - Login Seed User (test@eshop.com)',
        endpoint: '/api/login',
        authBearerVar: null,
        body: { email: '{{test_email}}', password: '{{test_password}}' },
        testScript: [
          `pm.test("API3 Setup Seed User login succeeds (200)", function () { pm.response.to.have.status(200); });`,
          `const json = pm.response.json();`,
          `pm.collectionVariables.set("cpn_seed_user_token", json.token || "");`,
          `pm.collectionVariables.set("cpn_seed_user_id", json.user && json.user.id ? String(json.user.id) : "");`
        ]
      }),
      makeReq({
        name: 'API3 [Setup 3] - Register fresh standard user (API 3)',
        endpoint: '/api/register',
        authBearerVar: null,
        body: { name: 'Cpn User', email: 'cpn_user_{{run_ts}}@domain.com', password: 'Password123!' },
        testScript: [
          `pm.test("API3 Setup Fresh User register succeeds", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'API3 [Setup 4] - Login fresh standard user (API 3)',
        endpoint: '/api/login',
        authBearerVar: null,
        body: { email: 'cpn_user_{{run_ts}}@domain.com', password: 'Password123!' },
        testScript: [
          `pm.test("API3 Setup Fresh User login succeeds (200)", function () { pm.response.to.have.status(200); });`,
          `const json = pm.response.json();`,
          `pm.collectionVariables.set("cpn_user_token", json.token || "");`,
          `pm.collectionVariables.set("cpn_user_id", json.user && json.user.id ? String(json.user.id) : "");`
        ]
      }),
      makeReq({
        name: 'API3 [Setup 5] - Register isolated user for TC_CPN_55',
        endpoint: '/api/register',
        authBearerVar: null,
        body: { name: 'Cpn55 Isolated', email: 'cpn55_{{run_ts}}@domain.com', password: 'Password123!' },
        testScript: [
          `pm.test("API3 Setup Isolated User register succeeds", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'API3 [Setup 6] - Login isolated user for TC_CPN_55',
        endpoint: '/api/login',
        authBearerVar: null,
        body: { email: 'cpn55_{{run_ts}}@domain.com', password: 'Password123!' },
        testScript: [
          `pm.test("API3 Setup Isolated User login succeeds (200)", function () { pm.response.to.have.status(200); });`,
          `const json = pm.response.json();`,
          `pm.collectionVariables.set("cpn55_user_token", json.token || "");`,
          `pm.collectionVariables.set("cpn55_user_id", json.user && json.user.id ? String(json.user.id) : "");`
        ]
      })
    ]
  };

  // Folder 1: Domain Partitions & BVA (TC_CPN_01 - TC_CPN_29)
  const missingCode = baseCoupon('X'); delete missingCode.code;
  const missingType = baseCoupon('DP10_{{run_ts}}'); delete missingType.type;
  const missingDiscount = baseCoupon('DP13_{{run_ts}}'); delete missingDiscount.discount_value;
  const missingMinOrder = baseCoupon('DP18_{{run_ts}}'); delete missingMinOrder.min_order_amount;
  const missingExpired = baseCoupon('DP21_{{run_ts}}'); delete missingExpired.expired_at;
  const missingMaxUses = baseCoupon('DP24_{{run_ts}}'); delete missingMaxUses.max_uses_per_user;

  const folderDomain = {
    name: '01 - Domain Partitions & BVA (TC_CPN_01 - TC_CPN_29)',
    item: [
      makeReq({
        name: 'TC_CPN_01 - Valid percent coupon with all 6 required fields',
        body: baseCoupon('DP01_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_01: Created successfully (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_01 [Verify] - Verify DP01 exists in GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_01 [Verify]: DP01 found in GET /api/coupons", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const code = "DP01_" + pm.collectionVariables.get("run_ts");`,
          `    const list = pm.response.json();`,
          `    pm.expect(list.some(c => c.code === code)).to.be.true;`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_02 - Valid fixed coupon lower boundaries (discount=1, min=0, max=1)',
        body: baseCoupon('DP02_{{run_ts}}', { type: 'fixed', discount_value: 1, min_order_amount: 0, max_uses_per_user: 1 }),
        testScript: [
          `pm.test("TC_CPN_02: Lower boundary coupon accepted (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_02 [Verify] - Verify min_order_amount=0 saved accurately (not JS falsy overwritten)',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_02 [Verify]: min_order_amount === 0, discount_value === 1, max_uses_per_user === 1", function () {`,
          `    const code = "DP02_" + pm.collectionVariables.get("run_ts");`,
          `    const found = pm.response.json().find(c => c.code === code);`,
          `    pm.expect(found).to.be.an("object");`,
          `    pm.expect(found.min_order_amount).to.eql(0);`,
          `    pm.expect(found.discount_value).to.eql(1);`,
          `    pm.expect(found.max_uses_per_user).to.eql(1);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_03 - Valid percent=100 and max_uses_per_user=5',
        body: baseCoupon('DP03_{{run_ts}}', { type: 'percent', discount_value: 100, max_uses_per_user: 5 }),
        testScript: [
          `pm.test("TC_CPN_03: 100% coupon accepted (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),

      makeReq({
        name: 'TC_CPN_04 - Long code (100 chars, unlimited per README.md)',
        prerequestScript: [
          `const ts = pm.collectionVariables.get("run_ts");`,
          `const prefix = "C".repeat(Math.max(10, 99 - ts.length));`,
          `pm.collectionVariables.set("cpn04_code", prefix + "_" + ts);`
        ],
        body: baseCoupon('{{cpn04_code}}'),
        testScript: [
          `pm.test("TC_CPN_04: 100-char code accepted (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_04 [Verify] - Verify 100-char code not truncated in GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_04 [Verify]: 100-char code preserved verbatim without truncation", function () {`,
          `    const expected = pm.collectionVariables.get("cpn04_code");`,
          `    const found = pm.response.json().find(c => c.code === expected);`,
          `    pm.expect(found).to.be.an("object");`,
          `    pm.expect(found.code).to.eql(expected);`,
          `    pm.expect(found.code.length).to.eql(100);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_05 - Short 2-char code ("Z9")',
        body: baseCoupon('Z9'),
        testScript: [
          `pm.test("TC_CPN_05: Short code Z9 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_05 [Cleanup 1] - Find Z9 id via GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `const found = pm.response.json().find(c => c.code === "Z9");`,
          `pm.collectionVariables.set("cpn05_id", found ? String(found.id) : "");`
        ]
      }),
      makeReq({
        name: 'TC_CPN_05 [Cleanup 2] - Delete Z9 to keep runs idempotent',
        method: 'DELETE',
        endpoint: '/api/admin/coupons/{{cpn05_id}}',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_05 [Cleanup]: Deleted Z9 cleanly (200)", function () { pm.response.to.have.status(200); });`
        ]
      }),

      reject400Req('TC_CPN_06', 'Missing code field', missingCode),
      reject400Req('TC_CPN_07', 'Empty code string ""', baseCoupon('')),
      reject400Req('TC_CPN_08', 'Whitespace-only code "   "', baseCoupon('   ')),
      reject400Req('TC_CPN_09A', 'Null code', baseCoupon(null)),
      reject400Req('TC_CPN_09B', 'Numeric code 12345 (wrong type)', baseCoupon(12345)),

      reject400Req('TC_CPN_10', 'Missing type field', missingType),
      reject400Req('TC_CPN_11', 'Invalid type "percentage" outside enum', baseCoupon('DP11_{{run_ts}}', { type: 'percentage' })),
      makeReq({
        name: 'TC_CPN_12A - Uppercase type "PERCENT" (check enum vs normalization)',
        body: baseCoupon('DP12A_{{run_ts}}', { type: 'PERCENT', discount_value: 10, min_order_amount: 0 }),
        testScript: [
          `pm.collectionVariables.set("cpn12a_status", String(pm.response.code));`,
          `pm.test("TC_CPN_12A: Handled safely (400 strict enum or 200/201 normalized, no 500)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([400, 200, 201]);`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_12A [Verify] - If DP12A created, verify apply-coupon computes 10% properly',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        body: { code: 'DP12A_{{run_ts}}', total_amount: 500000, user_id: 0 },
        rawBody: `{"code": "DP12A_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `if (Number(pm.collectionVariables.get("cpn12a_status")) === 400) {`,
          `    pm.test("TC_CPN_12A [Verify]: Strictly rejected with 400 at creation", function () { pm.expect(true).to.be.true; });`,
          `} else {`,
          `    pm.test("TC_CPN_12A [Verify]: Normalized PERCENT must calculate 10% discount = 50000", function () {`,
          `        pm.response.to.have.status(200);`,
          `        pm.expect(pm.response.json().discount_amount).to.eql(50000);`,
          `    });`,
          `}`
        ]
      }),
      reject400Req('TC_CPN_12B', 'Null type', baseCoupon('DP12B_{{run_ts}}', { type: null })),

      reject400Req('TC_CPN_13', 'Missing discount_value', missingDiscount),
      reject400Req('TC_CPN_14', 'Zero discount_value = 0 (must be > 0)', baseCoupon('DP14_{{run_ts}}', { discount_value: 0 })),
      reject400Req('TC_CPN_15', 'Negative discount_value = -10', baseCoupon('DP15_{{run_ts}}', { discount_value: -10 })),
      reject400Req('TC_CPN_16A', 'String discount_value = "abc"', baseCoupon('DP16A_{{run_ts}}', { discount_value: 'abc' })),
      reject400Req('TC_CPN_16B', 'Null discount_value', baseCoupon('DP16B_{{run_ts}}', { discount_value: null })),

      makeReq({
        name: 'TC_CPN_17 [Step 1] - Percent coupon with discount_value=150 (FR-17 only says > 0)',
        body: baseCoupon('DP17_{{run_ts}}', { type: 'percent', discount_value: 150, min_order_amount: 0 }),
        testScript: [
          `pm.collectionVariables.set("cpn17_status", String(pm.response.code));`,
          `pm.test("TC_CPN_17 [Step 1]: Does not crash with 500 (accepts 400 or 200/201 per literal FR-17)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([400, 200, 201]);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_17 [Step 2] - Check downstream FR-09 impact when applying 150% coupon',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "DP17_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `const createStatus = Number(pm.collectionVariables.get("cpn17_status"));`,
          `if (createStatus === 400) {`,
          `    pm.test("TC_CPN_17 [Step 2]: Rejected >100% safely at creation", function () { pm.expect(true).to.be.true; });`,
          `} else {`,
          `    pm.test("TC_CPN_17 [Step 2]: Applying 150% coupon must not result in negative final_amount", function () {`,
          `        pm.response.to.have.status(200);`,
          `        const res = pm.response.json();`,
          `        console.log("TC_CPN_17 observed apply-coupon (150% on 500k):", JSON.stringify(res));`,
          `        pm.expect(res.final_amount).to.be.at.least(0);`,
          `    });`,
          `}`
        ]
      }),

      reject400Req('TC_CPN_18', 'Missing min_order_amount', missingMinOrder),
      reject400Req('TC_CPN_19', 'Negative min_order_amount = -1', baseCoupon('DP19_{{run_ts}}', { min_order_amount: -1 })),
      reject400Req('TC_CPN_20A', 'String min_order_amount = "abc"', baseCoupon('DP20A_{{run_ts}}', { min_order_amount: 'abc' })),
      reject400Req('TC_CPN_20B', 'Null min_order_amount', baseCoupon('DP20B_{{run_ts}}', { min_order_amount: null })),

      reject400Req('TC_CPN_21', 'Missing expired_at', missingExpired),
      reject400Req('TC_CPN_22A', 'Empty expired_at = ""', baseCoupon('DP22A_{{run_ts}}', { expired_at: '' })),
      reject400Req('TC_CPN_22B', 'Null expired_at', baseCoupon('DP22B_{{run_ts}}', { expired_at: null })),
      reject400Req('TC_CPN_23', 'Invalid calendar date expired_at = "2025-13-45"', baseCoupon('DP23_{{run_ts}}', { expired_at: '2025-13-45' })),

      reject400Req('TC_CPN_24', 'Missing max_uses_per_user', missingMaxUses),
      reject400Req('TC_CPN_25', 'Zero max_uses_per_user = 0 (must be >= 1)', baseCoupon('DP25_{{run_ts}}', { max_uses_per_user: 0 })),
      makeReq({
        name: 'TC_CPN_26A - Fractional max_uses_per_user = 1.5 (observe strict README behavior)',
        body: baseCoupon('DP26A_{{run_ts}}', { max_uses_per_user: 1.5 }),
        testScript: [
          `pm.test("TC_CPN_26A: Does not crash 500 for fractional max_uses_per_user=1.5", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([400, 200, 201]);`,
          `    console.log("TC_CPN_26A status:", pm.response.code, pm.response.text());`,
          `});`
        ]
      }),
      reject400Req('TC_CPN_26B', 'String max_uses_per_user = "abc"', baseCoupon('DP26B_{{run_ts}}', { max_uses_per_user: 'abc' })),

      reject400Req('TC_CPN_27', 'Empty JSON object {}', {}),
      makeReq({
        name: 'TC_CPN_28 - Malformed JSON payload (must return 400, not 500)',
        rawBody: '{"code": "ERR_MALFORMED",',
        testScript: [
          `pm.test("TC_CPN_28: Malformed JSON returns 400 (no 500)", function () {`,
          `    pm.response.to.have.status(400);`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_29 - Non-object JSON Array [] (must return 400, not 500)',
        rawBody: '[]',
        testScript: [
          `pm.test("TC_CPN_29: JSON Array [] rejected with 400 (no 500)", function () {`,
          `    pm.response.to.have.status(400);`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `});`
        ]
      })
    ]
  };

  // Folder 2: State Transitions (TC_CPN_30 - TC_CPN_37)
  const folderState = {
    name: '02 - State Transitions (TC_CPN_30 - TC_CPN_37)',
    item: [
      makeReq({
        name: 'TC_CPN_30 [Step 1] - Create coupon ST01 (fixed 50000, min 200000, max 2)',
        body: baseCoupon('ST01_{{run_ts}}', { type: 'fixed', discount_value: 50000, min_order_amount: 200000, expired_at: '2099-12-31', max_uses_per_user: 2 }),
        testScript: [
          `pm.test("TC_CPN_30 [Step 1]: Created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_30 [Step 2] - Verify ST01 persisted with all 6 fields and is_active=1',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_30 [Step 2]: ST01 matches all 6 fields and is_active=1", function () {`,
          `    const code = "ST01_" + pm.collectionVariables.get("run_ts");`,
          `    const found = pm.response.json().find(c => c.code === code);`,
          `    pm.expect(found).to.be.an("object");`,
          `    pm.expect(found.type).to.eql("fixed");`,
          `    pm.expect(found.discount_value).to.eql(50000);`,
          `    pm.expect(found.min_order_amount).to.eql(200000);`,
          `    pm.expect(found.expired_at).to.eql("2099-12-31");`,
          `    pm.expect(found.max_uses_per_user).to.eql(2);`,
          `    pm.expect(found.is_active).to.eql(1);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_31 [Step 1] - Create ST02 (percent 20%, min 300000)',
        body: baseCoupon('ST02_{{run_ts}}', { type: 'percent', discount_value: 20, min_order_amount: 300000, expired_at: '2099-12-31', max_uses_per_user: 1 }),
        testScript: [
          `pm.test("TC_CPN_31 [Step 1]: ST02 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_31 [Step 2] - Apply ST02 with logged-in user token & dynamic user_id (FR-09)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "ST02_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_31 [Step 2]: ST02 applies 20% on 500000 -> discount=100000, final=400000", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const res = pm.response.json();`,
          `    pm.expect(res.discount_amount).to.eql(100000);`,
          `    pm.expect(res.final_amount).to.eql(400000);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_32 [Step 1] - Attempt duplicate creation of seed code SAVE10 (discount=99)',
        body: baseCoupon('SAVE10', { discount_value: 99 }),
        testScript: [
          `pm.test("TC_CPN_32 [Step 1]: Duplicate seed SAVE10 rejected (400/409)", function () { pm.expect(pm.response.code).to.be.oneOf([400, 409]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_32 [Step 2] - Verify SAVE10 count=1 and discount_value still 10',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_32 [Step 2]: Only one SAVE10 exists and discount_value === 10", function () {`,
          `    const matches = pm.response.json().filter(c => c.code === "SAVE10");`,
          `    pm.expect(matches.length).to.eql(1);`,
          `    pm.expect(matches[0].discount_value).to.eql(10);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_33 [Step 1] - Create dynamic coupon ST04 first time',
        body: baseCoupon('ST04_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_33 [Step 1]: First creation succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_33 [Step 2] - Create duplicate ST04 second time (must reject)',
        body: baseCoupon('ST04_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_33 [Step 2]: Second creation rejected (400/409)", function () { pm.expect(pm.response.code).to.be.oneOf([400, 409]); });`
        ]
      }),

      makeReq({
        name: 'TC_CPN_34 [Step 1] - Create uppercase ST05',
        body: baseCoupon('ST05_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_34 [Step 1]: ST05 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_34 [Step 2] - Create lowercase st05 (observe case sensitivity per README)',
        body: baseCoupon('st05_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_34 [Step 2]: No 500; accepts 400/409 or 200/201 depending on case sensitivity", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201, 400, 409]);`,
          `    console.log("TC_CPN_34 lowercase variant status:", pm.response.code);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_34 [Step 3] - Check GET /api/coupons count for ST05 vs st05',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_34 [Step 3]: GET /api/coupons succeeds and records case-variant behavior", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const ts = pm.collectionVariables.get("run_ts");`,
          `    const variants = pm.response.json().filter(c => c.code && c.code.toLowerCase() === ("st05_" + ts).toLowerCase());`,
          `    console.log("TC_CPN_34 observed variants count:", variants.length, JSON.stringify(variants.map(v => v.code)));`,
          `    pm.expect(variants.length).to.be.at.least(1);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_35 [Step 1] - Create ST06 for CRUD delete lifecycle',
        body: baseCoupon('ST06_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_35 [Step 1]: ST06 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_35 [Step 2] - Capture ST06 id from GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `const code = "ST06_" + pm.collectionVariables.get("run_ts");`,
          `const found = pm.response.json().find(c => c.code === code);`,
          `pm.expect(found).to.be.an("object");`,
          `pm.collectionVariables.set("cpn35_id", String(found.id));`
        ]
      }),
      makeReq({
        name: 'TC_CPN_35 [Step 3] - Admin DELETE /api/admin/coupons/{{cpn35_id}}',
        method: 'DELETE',
        endpoint: '/api/admin/coupons/{{cpn35_id}}',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_35 [Step 3]: Deleted ST06 (200)", function () { pm.response.to.have.status(200); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_35 [Step 4] - Deleted ST06 cannot be applied via POST /api/apply-coupon',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "ST06_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_35 [Step 4]: Apply deleted coupon rejected (400/404)", function () { pm.expect(pm.response.code).to.be.oneOf([400, 404]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_35 [Step 5] - Re-create ST06 after deletion succeeds',
        body: baseCoupon('ST06_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_35 [Step 5]: Re-creation of deleted code succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),

      makeReq({
        name: 'TC_CPN_36 [Step 1] - Failed creation ST07 (discount=-50) must return 400',
        body: baseCoupon('ST07_{{run_ts}}', { discount_value: -50 }),
        testScript: [
          `pm.test("TC_CPN_36 [Step 1]: Invalid payload rejected (400)", function () { pm.response.to.have.status(400); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_36 [Step 2] - Verify failed ST07 left no orphan record in GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_36 [Step 2]: Failed ST07 not saved in DB", function () {`,
          `    const code = "ST07_" + pm.collectionVariables.get("run_ts");`,
          `    pm.expect(pm.response.json().some(c => c.code === code)).to.be.false;`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_36 [Step 3] - Valid retry with same code ST07 succeeds',
        body: baseCoupon('ST07_{{run_ts}}', { discount_value: 15 }),
        testScript: [
          `pm.test("TC_CPN_36 [Step 3]: Valid retry ST07 succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),

      makeReq({
        name: 'TC_CPN_37 [Step 1] - Create coupon ST08 with past expired_at="2020-01-01"',
        body: baseCoupon('ST08_{{run_ts}}', { expired_at: '2020-01-01', min_order_amount: 0 }),
        testScript: [
          `pm.collectionVariables.set("cpn37_status", String(pm.response.code));`,
          `pm.test("TC_CPN_37 [Step 1]: No 500; either rejects past date (400) or creates (200/201)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([400, 200, 201]);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_37 [Step 2] - Apply past-expired ST08 must fail (FR-09 C2)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "ST08_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_37 [Step 2]: Applying past-expired coupon rejected (400/404)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([400, 404]);`,
          `});`
        ]
      })
    ]
  };

  // Folder 3: Security Tests (TC_CPN_38 - TC_CPN_48)
  const folderSecurity = {
    name: '03 - Security Tests (TC_CPN_38 - TC_CPN_48)',
    item: [
      makeReq({
        name: 'TC_CPN_38 - SEC-02: Missing Authorization header',
        authBearerVar: null,
        body: baseCoupon('SEC38_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_38: Missing Authorization returns 401", function () { pm.response.to.have.status(401); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_39 - SEC-02: Malformed Authorization header',
        rawAuthHeader: 'InvalidFormat',
        body: baseCoupon('SEC39_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_39: Malformed Authorization returns 401/403", function () { pm.expect(pm.response.code).to.be.oneOf([401, 403]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_40 - SEC-02: Tampered Admin JWT signature',
        rawAuthHeader: `Bearer ${tamperedJwt}`,
        body: baseCoupon('SEC40_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_40: Tampered JWT rejected (401/403)", function () { pm.expect(pm.response.code).to.be.oneOf([401, 403]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_41 - SEC-02: Unsigned JWT (alg: none, role: admin)',
        rawAuthHeader: `Bearer ${algNoneJwt}`,
        body: baseCoupon('SEC41_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_41: alg:none JWT rejected (401/403)", function () { pm.expect(pm.response.code).to.be.oneOf([401, 403]); });`
        ]
      }),

      makeReq({
        name: 'TC_CPN_42 [Step 1] - SEC-03 & FR-12: Seed user (role=user) calls POST /api/admin/coupons',
        authBearerVar: 'cpn_seed_user_token',
        body: baseCoupon('HACKUSER_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_42 [Step 1]: Standard seed user forbidden with 403", function () { pm.response.to.have.status(403); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_42 [Step 2] - Verify HACKUSER was not created',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_42 [Step 2]: No HACKUSER record created", function () {`,
          `    const code = "HACKUSER_" + pm.collectionVariables.get("run_ts");`,
          `    pm.expect(pm.response.json().some(c => c.code === code)).to.be.false;`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_43 [Setup] - Admin creates disposable DEL43 coupon for DELETE RBAC check',
        body: baseCoupon('DEL43_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_43 [Setup]: DEL43 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`,
          `const res = pm.response.json();`,
          `if (res && res.id) { pm.collectionVariables.set("cpn43_temp_id", String(res.id)); }`
        ]
      }),
      makeReq({
        name: 'TC_CPN_43 [Step 1] - SEC-03 & FR-12: Newly registered user calls POST /api/admin/coupons',
        authBearerVar: 'cpn_user_token',
        body: baseCoupon('HACKNEW_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_43 [Step 1]: Fresh user forbidden on POST /api/admin/coupons (403)", function () { pm.response.to.have.status(403); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_43 [Step 2] - Newly registered user calls DELETE /api/admin/coupons/{{cpn43_temp_id}}',
        method: 'DELETE',
        endpoint: '/api/admin/coupons/{{cpn43_temp_id}}',
        contentType: null,
        authBearerVar: 'cpn_user_token',
        testScript: [
          `pm.test("TC_CPN_43 [Step 2]: Fresh user forbidden on DELETE /api/admin/coupons/{{cpn43_temp_id}} (403)", function () { pm.response.to.have.status(403); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_43 [Step 3] - Verify DEL43 remains intact (and SAVE10 untouched)',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_43 [Step 3]: DEL43 still present & SAVE10 intact", function () {`,
          `    const code = "DEL43_" + pm.collectionVariables.get("run_ts");`,
          `    const list = pm.response.json();`,
          `    pm.expect(list.some(c => c.code === code)).to.be.true;`,
          `    pm.expect(list.some(c => c.id === 1 && c.code === "SAVE10")).to.be.true;`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_44 [Step 1] - SEC-04: Stored XSS payload in coupon code',
        body: baseCoupon(`<script>alert('XSS_{{run_ts}}')</script>`),
        testScript: [
          `pm.collectionVariables.set("cpn44_status", String(pm.response.code));`,
          `pm.test("TC_CPN_44 [Step 1]: Does not crash with 500", function () { pm.expect(pm.response.code).to.not.eql(500); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_44 [Step 2] - Audited Verify: GET /api/coupons should not echo raw <script>',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `if (Number(pm.collectionVariables.get("cpn44_status")) !== 400) {`,
          `    pm.test("TC_CPN_44 [Step 2]: Stored coupon code should not return raw unescaped <script>", function () {`,
          `        const ts = pm.collectionVariables.get("run_ts");`,
          `        const list = pm.response.json();`,
          `        const rawItem = list.find(c => c.code && c.code.includes("XSS_" + ts));`,
          `        pm.expect(rawItem ? rawItem.code : "").to.not.include("<script>");`,
          `    });`,
          `} else { pm.test("TC_CPN_44: XSS rejected at input", function () { pm.expect(true).to.be.true; }); }`
        ]
      }),

      makeReq({
        name: 'TC_CPN_45 [Step 1] - SEC-05: SQL Injection in code (DROP TABLE coupons)',
        body: baseCoupon(`SQLI_{{run_ts}}'); DROP TABLE coupons; --`),
        testScript: [
          `pm.test("TC_CPN_45 [Step 1]: No 500 and no SQLITE_ERROR leaked", function () {`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `    pm.expect(pm.response.text()).to.not.include("SQLITE_ERROR");`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_45 [Step 2] - Verify coupons table & seed coupons intact',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_45 [Step 2]: Seed coupons SAVE10 & BIGBUY remain intact", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const codes = pm.response.json().map(c => c.code);`,
          `    pm.expect(codes).to.include("SAVE10");`,
          `    pm.expect(codes).to.include("BIGBUY");`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_46A - SEC-05: SQL Injection isolated in type field (Single-Fault)',
        body: baseCoupon('SQLI46A_{{run_ts}}', { type: `percent' OR '1'='1` }),
        testScript: [
          `pm.test("TC_CPN_46A: SQLi in type does not return 500 or SQL error", function () {`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `    pm.expect(pm.response.text()).to.not.include("SQLITE_ERROR");`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_46B - SEC-05: SQL Injection isolated in expired_at field (Single-Fault)',
        body: baseCoupon('SQLI46B_{{run_ts}}', { type: 'percent', expired_at: `2099-12-31' --` }),
        testScript: [
          `pm.test("TC_CPN_46B: SQLi in expired_at does not return 500 or SQL error", function () {`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `    pm.expect(pm.response.text()).to.not.include("SQLITE_ERROR");`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_47 [Step 1] - Mass assignment id=1 and is_active=0',
        body: baseCoupon('MASS_{{run_ts}}', { id: 1, is_active: 0 }),
        testScript: [
          `pm.collectionVariables.set("cpn47_status", String(pm.response.code));`,
          `pm.test("TC_CPN_47 [Step 1]: Does not crash with 500", function () { pm.expect(pm.response.code).to.not.eql(500); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_47 [Step 2] - Verify id=1 (SAVE10) not overwritten & MASS is_active===1 if created',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_47 [Step 2]: SAVE10 intact at id=1; new record has id>4 and is_active===1", function () {`,
          `    const list = pm.response.json();`,
          `    const id1 = list.find(c => c.id === 1);`,
          `    pm.expect(id1).to.be.an("object");`,
          `    pm.expect(id1.code).to.eql("SAVE10");`,
          `    if (Number(pm.collectionVariables.get("cpn47_status")) !== 400) {`,
          `        const code = "MASS_" + pm.collectionVariables.get("run_ts");`,
          `        const created = list.find(c => c.code === code);`,
          `        pm.expect(created).to.be.an("object");`,
          `        pm.expect(created.id).to.be.above(4);`,
          `        pm.expect(created.is_active).to.eql(1);`,
          `    }`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_48 - Type/Object Injection in code ({"$ne":""}) & no stack trace',
        body: baseCoupon({ $ne: '' }),
        testScript: [
          `pm.test("TC_CPN_48: Object injection rejected with 400 and no stack trace", function () {`,
          `    pm.response.to.have.status(400);`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `    const text = pm.response.text();`,
          `    pm.expect(text).to.not.include("node_modules");`,
          `    pm.expect(text).to.not.include("at Object.");`,
          `});`
        ]
      })
    ]
  };

  // Folder 4: Schema Validation (TC_CPN_49 - TC_CPN_52)
  const folderSchema = {
    name: '04 - Schema Validation (TC_CPN_49 - TC_CPN_52)',
    item: [
      makeReq({
        name: 'TC_CPN_49 - Create success response JSON schema & no sensitive fields',
        body: baseCoupon('SC01_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_49: Success JSON schema valid (200/201, message string, optional int id, no leaks)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `    const body = pm.response.json();`,
          `    pm.expect(body).to.be.an("object");`,
          `    pm.expect(body.message).to.be.a("string").and.not.be.empty;`,
          `    if (body.id !== undefined) { pm.expect(body.id).to.be.a("number").and.at.least(1); }`,
          `    if (body.couponId !== undefined) { pm.expect(body.couponId).to.be.a("number").and.at.least(1); }`,
          `    pm.expect(body).to.not.have.property("password");`,
          `    pm.expect(body).to.not.have.property("SECRET_KEY");`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_50 - Coupon entity schema (8 typed fields) via GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_50: Coupon entity in GET /api/coupons has all 8 typed properties", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const list = pm.response.json();`,
          `    pm.expect(list).to.be.an("array");`,
          `    const code = "SC01_" + pm.collectionVariables.get("run_ts");`,
          `    const c = list.find(x => x.code === code);`,
          `    pm.expect(c).to.be.an("object");`,
          `    pm.expect(c.id).to.be.a("number");`,
          `    pm.expect(c.code).to.be.a("string");`,
          `    pm.expect(c.type).to.be.oneOf(["percent", "fixed"]);`,
          `    pm.expect(c.discount_value).to.be.a("number").and.above(0);`,
          `    pm.expect(c.min_order_amount).to.be.a("number").and.at.least(0);`,
          `    pm.expect(c.expired_at).to.be.a("string").and.not.be.empty;`,
          `    pm.expect(c.is_active).to.be.oneOf([0, 1]);`,
          `    pm.expect(c.max_uses_per_user).to.be.a("number").and.at.least(1);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_51A - Error schema (401 missing token)',
        authBearerVar: null,
        body: baseCoupon('SC51A_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_51A: 401 returns clean JSON error object", function () {`,
          `    pm.response.to.have.status(401);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `    const body = pm.response.json();`,
          `    pm.expect(body.error || body.message).to.be.a("string").and.not.be.empty;`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_51B - Error schema (403 user token)',
        authBearerVar: 'cpn_user_token',
        body: baseCoupon('SC51B_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_51B: 403 returns clean JSON error object", function () {`,
          `    pm.response.to.have.status(403);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `    const body = pm.response.json();`,
          `    pm.expect(body.error || body.message).to.be.a("string").and.not.be.empty;`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_51C - Error schema (400 empty body {})',
        body: {},
        testScript: [
          `pm.test("TC_CPN_51C: 400 returns clean JSON error object", function () {`,
          `    pm.response.to.have.status(400);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `    const body = pm.response.json();`,
          `    pm.expect(body.error || body.message).to.be.a("string").and.not.be.empty;`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_52 - Compatibility with Authorization (Admin) + X-Student-Id: 23120183',
        explicitStudentId: true,
        body: baseCoupon('SC52_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_52: Accepts X-Student-Id: 23120183 with Admin JWT and returns valid schema", function () {`,
          `    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183");`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `    pm.expect(pm.response.json().message).to.be.a("string").and.not.be.empty;`,
          `});`
        ]
      })
    ]
  };

  // Folder 5: Human Extended Test Cases (TC_CPN_53 - TC_CPN_58)
  const folderExtended = {
    name: '05 - Human Extended Tests (TC_CPN_53 - TC_CPN_58)',
    item: [
      makeReq({
        name: 'TC_CPN_53 [Step 1] - Create BV53 (percent 10, min_order_amount=300000)',
        body: baseCoupon('BV53_{{run_ts}}', { type: 'percent', discount_value: 10, min_order_amount: 300000, expired_at: '2099-12-31', max_uses_per_user: 5 }),
        testScript: [
          `pm.test("TC_CPN_53 [Step 1]: BV53 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_53 [Step 2] - Apply BV53 at exact min_order_amount=300000 (>= boundary)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "BV53_{{run_ts}}", "total_amount": 300000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_53 [Step 2]: total=300000 passes >= boundary (discount=30000, final=270000)", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const res = pm.response.json();`,
          `    pm.expect(res.discount_amount).to.eql(30000);`,
          `    pm.expect(res.final_amount).to.eql(270000);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_53 [Step 3] - Apply BV53 just below boundary at total_amount=299999',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "BV53_{{run_ts}}", "total_amount": 299999, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_53 [Step 3]: total=299999 rejected with 400 (below min_order_amount)", function () { pm.response.to.have.status(400); });`
        ]
      }),

      makeReq({
        name: 'TC_CPN_54 [Step 1] - Create coupon A expiring today ({{cpn_today}})',
        body: baseCoupon('EX54A_{{run_ts}}', { type: 'fixed', discount_value: 50000, min_order_amount: 100000, expired_at: '{{cpn_today}}' }),
        testScript: [
          `pm.test("TC_CPN_54 [Step 1]: EX54A created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_54 [Step 2] - Create coupon B expiring tomorrow ({{cpn_tomorrow}})',
        body: baseCoupon('EX54B_{{run_ts}}', { type: 'fixed', discount_value: 50000, min_order_amount: 100000, expired_at: '{{cpn_tomorrow}}' }),
        testScript: [
          `pm.test("TC_CPN_54 [Step 2]: EX54B created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_54 [Step 3] - Apply coupon A (expired_at=today, FR-09 C2 strict today < expired_at)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "EX54A_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_54 [Step 3]: Coupon expiring today rejected per README FR-09 C2 ('before expired_at')", function () {`,
          `    console.log("TC_CPN_54 Step 3 (today=" + pm.collectionVariables.get("cpn_today") + ") status:", pm.response.code, pm.response.text());`,
          `    pm.response.to.have.status(400);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_54 [Step 4] - Apply coupon B (expired_at=tomorrow, valid per C2)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "EX54B_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_54 [Step 4]: Coupon expiring tomorrow accepted (200, discount=50000)", function () {`,
          `    pm.response.to.have.status(200);`,
          `    pm.expect(pm.response.json().discount_amount).to.eql(50000);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_55 [Step 1] - Create LIM55 with max_uses_per_user=1',
        body: baseCoupon('LIM55_{{run_ts}}', { type: 'percent', discount_value: 20, min_order_amount: 100000, max_uses_per_user: 1 }),
        testScript: [
          `pm.test("TC_CPN_55 [Step 1]: LIM55 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_55 [Step 2] - Pha A: Isolated user applies LIM55 first time (must succeed)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn55_user_token',
        rawBody: `{"code": "LIM55_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn55_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_55 [Step 2]: First apply succeeds (200, discount=100000)", function () {`,
          `    pm.response.to.have.status(200);`,
          `    pm.expect(pm.response.json().discount_amount).to.eql(100000);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_55 [Step 3] - Pha A: Isolated user applies LIM55 second time immediately',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn55_user_token',
        rawBody: `{"code": "LIM55_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn55_user_id}}}`,
        testScript: [
          `pm.collectionVariables.set("cpn55_step3_status", String(pm.response.code));`,
          `pm.test("TC_CPN_55 [Step 3]: Pha A recorded (no 500); continuing to Pha B Checkout if still 200", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 400]);`,
          `    console.log("TC_CPN_55 Pha A 2nd apply status:", pm.response.code);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_55 [Step 4] - Pha B: Isolated user adds product to cart',
        endpoint: '/api/cart',
        authBearerVar: 'cpn55_user_token',
        body: { id: 5, name: 'Bàn phím cơ Keychron Q1', price: 4000000, quantity: 1 },
        testScript: [
          `pm.test("TC_CPN_55 [Step 4]: Added item to cart", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_55 [Step 5] - Pha B: Isolated user places checkout with coupon LIM55',
        endpoint: '/api/checkout',
        authBearerVar: 'cpn55_user_token',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, Q1', coupon_code: 'LIM55_{{run_ts}}' },
        testScript: [
          `pm.test("TC_CPN_55 [Step 5]: Checkout completes (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_55 [Step 6] - Final C5 Check: Re-applying LIM55 after Checkout must be rejected (400)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn55_user_token',
        rawBody: `{"code": "LIM55_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn55_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_55 [Step 6]: Exceeding max_uses_per_user=1 must be rejected (400) per FR-09 C5", function () {`,
          `    console.log("TC_CPN_55 Pha B post-checkout apply status:", pm.response.code, pm.response.text());`,
          `    pm.response.to.have.status(400);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_56A - FR-12: Unauthenticated POST /api/coupons must not succeed',
        endpoint: '/api/coupons',
        authBearerVar: null,
        body: baseCoupon('SEC56A_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_56A: Unauthenticated POST /api/coupons rejected (401/403/404, never 200/201)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([401, 403, 404]);`,
          `    pm.expect(pm.response.code).to.not.be.oneOf([200, 201, 500]);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_56B - FR-12 & SEC-03: Standard user calls POST /api/coupons',
        endpoint: '/api/coupons',
        authBearerVar: 'cpn_seed_user_token',
        body: baseCoupon('SEC56U_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_56B: Non-admin user blocked on POST /api/coupons (403/401/404, never 200/201)", function () {`,
          `    console.log("TC_CPN_56B user POST /api/coupons status:", pm.response.code, pm.response.text());`,
          `    pm.expect(pm.response.code).to.be.oneOf([401, 403, 404]);`,
          `    pm.expect(pm.response.code).to.not.be.oneOf([200, 201, 500]);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_56B [Verify] - Verify SEC56U was not created via GET /api/coupons',
        method: 'GET',
        endpoint: '/api/coupons',
        contentType: null,
        testScript: [
          `pm.test("TC_CPN_56B [Verify]: No SEC56U coupon created by non-admin", function () {`,
          `    const code = "SEC56U_" + pm.collectionVariables.get("run_ts");`,
          `    pm.expect(pm.response.json().some(c => c.code === code)).to.be.false;`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CPN_56C - Admin calls POST /api/coupons (200/201 if alias exists, or 404 if /api/admin/coupons only)',
        endpoint: '/api/coupons',
        body: baseCoupon('SEC56ADM_{{run_ts}}'),
        testScript: [
          `pm.test("TC_CPN_56C: Admin POST /api/coupons returns 200/201 (alias) or 404 (spec path only), no 500", function () {`,
          `    console.log("TC_CPN_56C admin POST /api/coupons status:", pm.response.code);`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201, 404]);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_57 [Step 1] - Create FX57 (fixed 100000, min_order_amount=300000)',
        body: baseCoupon('FX57_{{run_ts}}', { type: 'fixed', discount_value: 100000, min_order_amount: 300000, expired_at: '2099-12-31', max_uses_per_user: 5 }),
        testScript: [
          `pm.test("TC_CPN_57 [Step 1]: FX57 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_57 [Step 2] - Apply FX57 to 450000 -> discount=100000, final=350000 (FR-09 fixed formula)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "FX57_{{run_ts}}", "total_amount": 450000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_57 [Step 2]: Fixed coupon gives discount=100000, final=350000", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const res = pm.response.json();`,
          `    pm.expect(res.discount_amount).to.eql(100000);`,
          `    pm.expect(res.final_amount).to.eql(350000);`,
          `});`
        ]
      }),

      makeReq({
        name: 'TC_CPN_58 [Step 1] - Create FX58 (fixed 600000 > test order 500000)',
        body: baseCoupon('FX58_{{run_ts}}', { type: 'fixed', discount_value: 600000, min_order_amount: 0, expired_at: '2099-12-31', max_uses_per_user: 5 }),
        testScript: [
          `pm.test("TC_CPN_58 [Step 1]: FX58 created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CPN_58 [Step 2] - Apply FX58 (600000) to total=500000 (check negative final_amount risk)',
        endpoint: '/api/apply-coupon',
        authBearerVar: 'cpn_user_token',
        rawBody: `{"code": "FX58_{{run_ts}}", "total_amount": 500000, "user_id": {{cpn_user_id}}}`,
        testScript: [
          `pm.test("TC_CPN_58 [Step 2]: Fixed discount > total_amount should not produce negative final_amount", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const res = pm.response.json();`,
          `    console.log("TC_CPN_58 observed fixed>total result:", JSON.stringify(res));`,
          `    pm.expect(res.final_amount).to.be.at.least(0);`,
          `});`
        ]
      })
    ]
  };

  return {
    name: 'API 3 - POST /api/admin/coupons (FR-17 & FR-12)',
    item: [folderSetup, folderDomain, folderState, folderSecurity, folderSchema, folderExtended]
  };
}

module.exports = { buildApi3Folder };
