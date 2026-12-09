const fs = require('fs');
const path = require('path');

const OUT_PATH = path.join(__dirname, 'eshop-ci-suite.postman_collection.json');
const includeFailingBug = process.argv.includes('--include-failing-bug');

function makeReq({
  name,
  method = 'POST',
  endpoint,
  body = null,
  contentType = 'application/json',
  authBearerVar = null,
  prerequestScript = [],
  testScript = []
}) {
  const headers = [];
  if (contentType) headers.push({ key: 'Content-Type', value: contentType });
  if (authBearerVar) headers.push({ key: 'Authorization', value: `Bearer {{${authBearerVar}}}` });

  const req = {
    method,
    header: headers,
    url: {
      raw: `{{base_url}}${endpoint}`,
      host: ['{{base_url}}'],
      path: endpoint.replace(/^\//, '').split('/')
    }
  };
  if (body !== null) {
    req.body = {
      mode: 'raw',
      raw: typeof body === 'string' ? body : JSON.stringify(body, null, 2),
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
  if (events.length > 0) item.event = events;
  return item;
}

const api1Folder = {
  name: 'CI - API 1: POST /api/register (FR-01)',
  item: [
    makeReq({
      name: 'TC_REG_01 - Valid standard registration & schema',
      endpoint: '/api/register',
      body: { name: 'CI User One', email: 'ci_reg01_{{ci_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        'pm.test("TC_REG_01: Status 200 OK & valid schema", function () {',
        '    pm.response.to.have.status(200);',
        '    const body = pm.response.json();',
        '    pm.expect(body.message).to.be.a("string").and.not.be.empty;',
        '    pm.expect(body.id).to.be.a("number").and.at.least(1);',
        '});'
      ]
    }),
    makeReq({
      name: 'TC_REG_02 - Valid 8-char password & Vietnamese name',
      endpoint: '/api/register',
      body: { name: 'Nguyễn Văn An', email: 'ci_reg02_{{ci_ts}}@domain.com', password: 'Abc123!@' },
      testScript: ['pm.test("TC_REG_02: Status 200 OK", function () { pm.response.to.have.status(200); });']
    }),
    makeReq({
      name: 'TC_REG_10 [Step 1] - Long 256-char name (unlimited per README)',
      endpoint: '/api/register',
      body: { name: 'N'.repeat(256), email: 'ci_reg10_{{ci_ts}}@domain.com', password: 'Password123!' },
      testScript: ['pm.test("TC_REG_10 [Step 1]: 256-char name accepted (200)", function () { pm.response.to.have.status(200); });']
    }),
    makeReq({
      name: 'TC_REG_10 [Step 2] - Login verifies 256-char name preserved',
      endpoint: '/api/login',
      body: { email: 'ci_reg10_{{ci_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        'pm.test("TC_REG_10 [Step 2]: Login succeeds & preserves 256 chars", function () {',
        '    pm.response.to.have.status(200);',
        '    pm.expect(pm.response.json().user.name).to.have.lengthOf(256);',
        '});'
      ]
    }),
    makeReq({
      name: 'TC_REG_03 - Valid 1-char name & plus-tag email + no password leak',
      endpoint: '/api/register',
      body: { name: 'A', email: 'ci_reg03+tag_{{ci_ts}}@sub.domain.com', password: 'Password123!' },
      testScript: [
        'pm.test("TC_REG_03 & TC_REG_47: Status 200 OK & no password leaked in JSON", function () {',
        '    pm.response.to.have.status(200);',
        '    const body = pm.response.json();',
        '    pm.expect(body).to.not.have.property("password");',
        '});'
      ]
    })
  ]
};

const api2Folder = {
  name: 'CI - API 2: POST /api/checkout (FR-08)',
  item: [
    makeReq({
      name: 'CI API2 [Setup 1] - Register user for checkout',
      endpoint: '/api/register',
      body: { name: 'CI Checkout', email: 'ci_chk_{{ci_ts}}@domain.com', password: 'Password123!' },
      testScript: ['pm.test("CI API2 Setup register 200", function () { pm.response.to.have.status(200); });']
    }),
    makeReq({
      name: 'CI API2 [Setup 2] - Login user for checkout',
      endpoint: '/api/login',
      body: { email: 'ci_chk_{{ci_ts}}@domain.com', password: 'Password123!' },
      testScript: [
        'pm.test("CI API2 Setup login 200", function () { pm.response.to.have.status(200); });',
        'pm.collectionVariables.set("ci_chk_token", pm.response.json().token || "");'
      ]
    }),
    makeReq({
      name: 'CI API2 [Setup 3] - Add Keychron Q1 (qty=2) to cart',
      endpoint: '/api/cart',
      authBearerVar: 'ci_chk_token',
      body: { id: 5, name: 'Bàn phím cơ Keychron Q1', price: 4000000, quantity: 2 },
      testScript: ['pm.test("CI API2 Setup add cart 200", function () { pm.response.to.have.status(200); });']
    }),
    makeReq({
      name: 'TC_CHK_02 - Checkout qty=2 (8,000,000) & UTF-8 shipping_address + schema check',
      endpoint: '/api/checkout',
      authBearerVar: 'ci_chk_token',
      body: { total_amount: 8000000, shipping_address: 'Số 227/12 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM' },
      testScript: [
        'pm.test("TC_CHK_02 & TC_CHK_43: Checkout succeeds with valid schema", function () {',
        '    pm.expect(pm.response.code).to.be.oneOf([200, 201]);',
        '    const body = pm.response.json();',
        '    pm.expect(body.message).to.be.a("string").and.not.be.empty;',
        '    pm.expect(body.orderId).to.be.a("number").and.at.least(1);',
        '});'
      ]
    }),
    makeReq({
      name: 'TC_CHK_02 [Verify] - Verify saved order total=8000000 & UTF-8 in my-orders',
      method: 'GET',
      endpoint: '/api/orders/my-orders',
      contentType: null,
      authBearerVar: 'ci_chk_token',
      testScript: [
        'pm.test("TC_CHK_02 [Verify]: Saved order preserves 8000000 & UTF-8", function () {',
        '    pm.response.to.have.status(200);',
        '    const orders = pm.response.json();',
        '    pm.expect(orders[0].total_amount).to.eql(8000000);',
        '    pm.expect(orders[0].shipping_address).to.eql("Số 227/12 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM");',
        '});'
      ]
    }),
    makeReq({
      name: 'TC_CHK_31 - SEC-02: Missing Authorization on checkout rejected (401)',
      endpoint: '/api/checkout',
      body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
      testScript: ['pm.test("TC_CHK_31: Missing token returns 401", function () { pm.response.to.have.status(401); });']
    })
  ]
};

const api3Items = [
  makeReq({
    name: 'CI API3 [Setup 1] - Admin login & compute UTC/local dates',
    endpoint: '/api/login',
    body: { email: '{{admin_email}}', password: '{{admin_password}}' },
    testScript: [
      'pm.test("CI API3 Setup Admin login 200", function () { pm.response.to.have.status(200); });',
      'pm.collectionVariables.set("ci_admin_token", pm.response.json().token || "");',
      'const now = new Date();',
      'const tomorrow = new Date(now.getTime() + 86400000);',
      'pm.collectionVariables.set("ci_today", now.toISOString().slice(0, 10));',
      'pm.collectionVariables.set("ci_tomorrow", tomorrow.toISOString().slice(0, 10));'
    ]
  }),
  makeReq({
    name: 'CI API3 [Setup 2] - Register user for apply-coupon checks',
    endpoint: '/api/register',
    body: { name: 'CI Cpn User', email: 'ci_cpn_{{ci_ts}}@domain.com', password: 'Password123!' },
    testScript: ['pm.test("CI API3 Setup register 200", function () { pm.response.to.have.status(200); });']
  }),
  makeReq({
    name: 'CI API3 [Setup 3] - Login user for apply-coupon checks',
    endpoint: '/api/login',
    body: { email: 'ci_cpn_{{ci_ts}}@domain.com', password: 'Password123!' },
    testScript: [
      'pm.test("CI API3 Setup login 200", function () { pm.response.to.have.status(200); });',
      'const res = pm.response.json();',
      'pm.collectionVariables.set("ci_cpn_token", res.token || "");',
      'pm.collectionVariables.set("ci_cpn_uid", String(res.user.id));'
    ]
  }),
  makeReq({
    name: 'TC_CPN_01 - Admin creates valid percent coupon',
    endpoint: '/api/admin/coupons',
    authBearerVar: 'ci_admin_token',
    body: { code: 'CI_DP01_{{ci_ts}}', type: 'percent', discount_value: 15, min_order_amount: 200000, expired_at: '2099-12-31', max_uses_per_user: 1 },
    testScript: ['pm.test("TC_CPN_01: Coupon created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });']
  }),
  makeReq({
    name: 'TC_CPN_02 - Lower boundary fixed coupon (min_order_amount=0)',
    endpoint: '/api/admin/coupons',
    authBearerVar: 'ci_admin_token',
    body: { code: 'CI_DP02_{{ci_ts}}', type: 'fixed', discount_value: 1, min_order_amount: 0, expired_at: '2099-12-31', max_uses_per_user: 1 },
    testScript: ['pm.test("TC_CPN_02: Lower boundary coupon created", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });']
  }),
  makeReq({
    name: 'TC_CPN_35 [Step 1] - Create & capture ID for CRUD delete check',
    endpoint: '/api/admin/coupons',
    authBearerVar: 'ci_admin_token',
    body: { code: 'CI_ST06_{{ci_ts}}', type: 'fixed', discount_value: 50000, min_order_amount: 100000, expired_at: '2099-12-31', max_uses_per_user: 1 },
    testScript: [
      'pm.test("TC_CPN_35 [Step 1]: Created (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
      'pm.collectionVariables.set("ci_st06_id", String(pm.response.json().id));'
    ]
  }),
  makeReq({
    name: 'TC_CPN_35 [Step 2] - Admin deletes CI_ST06',
    method: 'DELETE',
    endpoint: '/api/admin/coupons/{{ci_st06_id}}',
    contentType: null,
    authBearerVar: 'ci_admin_token',
    testScript: ['pm.test("TC_CPN_35 [Step 2]: Deleted cleanly (200)", function () { pm.response.to.have.status(200); });']
  }),
  makeReq({
    name: 'TC_CPN_38 - SEC-02: Missing Authorization on POST /api/admin/coupons (401)',
    endpoint: '/api/admin/coupons',
    body: { code: 'CI_NOAUTH_{{ci_ts}}', type: 'percent', discount_value: 10, min_order_amount: 0, expired_at: '2099-12-31', max_uses_per_user: 1 },
    testScript: ['pm.test("TC_CPN_38: Missing token rejected (401)", function () { pm.response.to.have.status(401); });']
  }),
  makeReq({
    name: 'TC_CPN_54 [Step 1] - Create coupon expiring today ({{ci_today}})',
    endpoint: '/api/admin/coupons',
    authBearerVar: 'ci_admin_token',
    body: { code: 'CI_EX54A_{{ci_ts}}', type: 'fixed', discount_value: 50000, min_order_amount: 100000, expired_at: '{{ci_today}}', max_uses_per_user: 1 },
    testScript: ['pm.test("TC_CPN_54 [Step 1]: Created today-expiry coupon", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });']
  }),
  makeReq({
    name: 'TC_CPN_54 [Step 2] - Create coupon expiring tomorrow ({{ci_tomorrow}})',
    endpoint: '/api/admin/coupons',
    authBearerVar: 'ci_admin_token',
    body: { code: 'CI_EX54B_{{ci_ts}}', type: 'fixed', discount_value: 50000, min_order_amount: 100000, expired_at: '{{ci_tomorrow}}', max_uses_per_user: 1 },
    testScript: ['pm.test("TC_CPN_54 [Step 2]: Created tomorrow-expiry coupon", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });']
  }),
  makeReq({
    name: 'TC_CPN_54 [Step 3] - Today-expiry coupon rejected per FR-09 C2',
    endpoint: '/api/apply-coupon',
    authBearerVar: 'ci_cpn_token',
    body: '{"code": "CI_EX54A_{{ci_ts}}", "total_amount": 500000, "user_id": {{ci_cpn_uid}}}',
    testScript: ['pm.test("TC_CPN_54 [Step 3]: Expired today rejected (400)", function () { pm.response.to.have.status(400); });']
  }),
  makeReq({
    name: 'TC_CPN_54 [Step 4] - Tomorrow-expiry coupon accepted (200)',
    endpoint: '/api/apply-coupon',
    authBearerVar: 'ci_cpn_token',
    body: '{"code": "CI_EX54B_{{ci_ts}}", "total_amount": 500000, "user_id": {{ci_cpn_uid}}}',
    testScript: ['pm.test("TC_CPN_54 [Step 4]: Expiring tomorrow accepted (200)", function () { pm.response.to.have.status(200); });']
  }),
  makeReq({
    name: 'TC_CPN_57 [Step 1] - Create fixed coupon CI_FX57 (100000, min 300000)',
    endpoint: '/api/admin/coupons',
    authBearerVar: 'ci_admin_token',
    body: { code: 'CI_FX57_{{ci_ts}}', type: 'fixed', discount_value: 100000, min_order_amount: 300000, expired_at: '2099-12-31', max_uses_per_user: 5 },
    testScript: ['pm.test("TC_CPN_57 [Step 1]: FX57 created", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });']
  }),
  makeReq({
    name: 'TC_CPN_57 [Step 2] - Verify fixed formula on 450000 (discount=100000, final=350000)',
    endpoint: '/api/apply-coupon',
    authBearerVar: 'ci_cpn_token',
    body: '{"code": "CI_FX57_{{ci_ts}}", "total_amount": 450000, "user_id": {{ci_cpn_uid}}}',
    testScript: [
      'pm.test("TC_CPN_57 [Step 2]: Fixed coupon yields discount=100000, final=350000", function () {',
      '    pm.response.to.have.status(200);',
      '    const res = pm.response.json();',
      '    pm.expect(res.discount_amount).to.eql(100000);',
      '    pm.expect(res.final_amount).to.eql(350000);',
      '});'
    ]
  })
];

if (includeFailingBug) {
  api3Items.push(
    makeReq({
      name: 'TC_CPN_53 [Step 1] - Create BV53 (percent 10, min_order_amount=300000)',
      endpoint: '/api/admin/coupons',
      authBearerVar: 'ci_admin_token',
      body: { code: 'CI_BV53_{{ci_ts}}', type: 'percent', discount_value: 10, min_order_amount: 300000, expired_at: '2099-12-31', max_uses_per_user: 5 },
      testScript: ['pm.test("TC_CPN_53 [Step 1]: BV53 created", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });']
    }),
    makeReq({
      name: 'TC_CPN_53 [Step 2] - Regression Check: exact min_order_amount=300000 must be accepted (>= boundary FR-09 C3)',
      endpoint: '/api/apply-coupon',
      authBearerVar: 'ci_cpn_token',
      body: '{"code": "CI_BV53_{{ci_ts}}", "total_amount": 300000, "user_id": {{ci_cpn_uid}}}',
      testScript: [
        'pm.test("TC_CPN_53 [Step 2]: total=300000 passes >= boundary (200 expected, catches BUG-CPN-06)", function () {',
        '    pm.response.to.have.status(200);',
        '});'
      ]
    })
  );
}

const api3Folder = {
  name: 'CI - API 3: POST /api/admin/coupons (FR-17 & FR-12)',
  item: api3Items
};

const ciCollection = {
  info: {
    _postman_id: 'eshop-hw06-23120183-ci-suite',
    name: 'EShop HW06 CI Regression Gate (23120183)',
    description: includeFailingBug
      ? 'CI Sample Commit 2: includes TC_CPN_53 failing regression check (BUG-CPN-06) -> expects exactly 1 failed assertion.'
      : 'CI Sample Commit 1: verified regression gate covering API 1, API 2, and API 3 -> all assertions passing.',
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
          'if (!pm.collectionVariables.get("ci_ts")) { pm.collectionVariables.set("ci_ts", Date.now().toString()); }'
        ]
      }
    },
    {
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [
          'pm.test("[CI Global] X-Student-Id header is 23120183", function () {',
          '    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183");',
          '});'
        ]
      }
    }
  ],
  variable: [
    { key: 'ci_ts', value: '' },
    { key: 'ci_chk_token', value: '' },
    { key: 'ci_admin_token', value: '' },
    { key: 'ci_cpn_token', value: '' },
    { key: 'ci_cpn_uid', value: '' },
    { key: 'ci_st06_id', value: '' },
    { key: 'ci_today', value: '' },
    { key: 'ci_tomorrow', value: '' }
  ],
  item: [api1Folder, api2Folder, api3Folder]
};

fs.writeFileSync(OUT_PATH, JSON.stringify(ciCollection, null, 2));
console.log(`Generated ${OUT_PATH} (includeFailingBug=${includeFailingBug})`);
