const DEFAULT_ITEM = {
  id: 5,
  name: 'Bàn phím cơ Keychron Q1',
  price: 4000000,
  quantity: 1
};

function makeReq({
  name,
  method = 'POST',
  endpoint = '/api/checkout',
  body = null,
  rawBody = null,
  contentType = 'application/json',
  authBearerVar = 'chk_token',
  rawAuthHeader = null,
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

  const item = { name, request: req };
  if (testScript.length > 0) {
    item.event = [{ listen: 'test', script: { type: 'text/javascript', exec: testScript } }];
  }
  return item;
}

function setupFreshUserSteps(tcTag, { addCart = true, cartItems = [DEFAULT_ITEM], tokenVar = 'chk_token', uidVar = 'chk_uid' } = {}) {
  const email = `${tcTag}_{{run_ts}}@domain.com`;
  const steps = [
    makeReq({
      name: `${tcTag} [Setup 1] - Register fresh user`,
      endpoint: '/api/register',
      authBearerVar: null,
      body: { name: `Chk ${tcTag}`, email, password: 'Password123!' }
    }),
    makeReq({
      name: `${tcTag} [Setup 2] - Login fresh user`,
      endpoint: '/api/login',
      authBearerVar: null,
      body: { email, password: 'Password123!' },
      testScript: [
        `const json = pm.response.json();`,
        `pm.collectionVariables.set("${tokenVar}", json.token || "");`,
        `pm.collectionVariables.set("${uidVar}", json.user && json.user.id ? String(json.user.id) : "");`
      ]
    })
  ];

  if (addCart) {
    cartItems.forEach((item, idx) => {
      steps.push(
        makeReq({
          name: `${tcTag} [Setup ${3 + idx}] - Add item id=${item.id} to cart`,
          endpoint: '/api/cart',
          authBearerVar: tokenVar,
          body: item
        })
      );
    });
  }
  return steps;
}

function checkTotalAmountTest(tcId, expectedTotal = 4000000) {
  return [
    makeReq({
      name: `${tcId} [Verify] - Check saved order total_amount via GET /api/orders/my-orders`,
      method: 'GET',
      endpoint: '/api/orders/my-orders',
      contentType: null,
      testScript: [
        `const checkoutCode = Number(pm.collectionVariables.get("chk_last_status") || 0);`,
        `const raw = pm.response.json();`,
        `const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
        `pm.test("${tcId} [Verify]: Stored order must equal ${expectedTotal} (never client tampered value)", function () {`,
        `    if (checkoutCode === 200 || checkoutCode === 201) {`,
        `        pm.expect(orders.length).to.be.at.least(1);`,
        `        const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
        `        pm.expect(latest.total_amount).to.be.a("number").and.eql(${expectedTotal});`,
        `    } else {`,
        `        pm.expect(orders.length).to.eql(0);`,
        `    }`,
        `});`
      ]
    })
  ];
}

function makeTamperAmountCase(tcId, label, submittedAmount, expectedTotal = 4000000) {
  return [
    ...setupFreshUserSteps(tcId.toLowerCase()),
    makeReq({
      name: `${tcId} - ${label}`,
      body: { total_amount: submittedAmount, shipping_address: '123 Le Loi, Q1, TP.HCM' },
      testScript: [
        `pm.collectionVariables.set("chk_last_status", String(pm.response.code));`,
        `pm.test("${tcId}: Checkout rejects (400) or ignores tampered total_amount (not 500)", function () {`,
        `    pm.expect(pm.response.code).to.be.oneOf([200, 201, 400]);`,
        `    pm.expect(pm.response.code).to.not.eql(500);`,
        `});`
      ]
    }),
    ...checkTotalAmountTest(tcId, expectedTotal)
  ];
}

function makeInvalidAddressOrBodyCase(tcId, label, { body = null, rawBody = null } = {}) {
  const testTitle = JSON.stringify(`${tcId}: Rejects invalid input with 400 (${label})`);
  const noCrashTitle = JSON.stringify(`${tcId}: Does not crash with 500`);
  return [
    ...setupFreshUserSteps(tcId.toLowerCase()),
    makeReq({
      name: `${tcId} - ${label}`,
      body,
      rawBody,
      testScript: [
        `pm.test(${testTitle}, function () {`,
        `    pm.response.to.have.status(400);`,
        `});`,
        `pm.test(${noCrashTitle}, function () {`,
        `    pm.expect(pm.response.code).to.not.eql(500);`,
        `});`
      ]
    })
  ];
}

function buildApi2Folder() {
  const longAddr300 = 'A'.repeat(300);

  const folderSetup = {
    name: '00 - Admin Setup (API 2)',
    item: [
      makeReq({
        name: 'API2 [Admin Setup] - Login as Admin',
        endpoint: '/api/login',
        authBearerVar: null,
        body: { email: '{{admin_email}}', password: '{{admin_password}}' },
        testScript: [
          `pm.test("Admin login succeeds (200)", function () { pm.response.to.have.status(200); });`,
          `pm.collectionVariables.set("chk_admin_token", pm.response.json().token || "");`
        ]
      })
    ]
  };

  // Folder 1: Domain Partitions & BVA (TC_CHK_01 - TC_CHK_21)
  const folderDomain = {
    name: '01 - Domain Partitions & BVA (TC_CHK_01 - TC_CHK_21)',
    item: [
      ...setupFreshUserSteps('tc_chk_01'),
      makeReq({
        name: 'TC_CHK_01 - Valid checkout with 1 item and ASCII address',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, Q1, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_01: Status is 200 or 201", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_02', {
        cartItems: [{ ...DEFAULT_ITEM, quantity: 2 }]
      }),
      makeReq({
        name: 'TC_CHK_02 - Valid checkout qty=2 (8,000,000) & UTF-8 address',
        body: { total_amount: 8000000, shipping_address: 'Số 227/12 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_02: Status is 200 or 201", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_02 [Verify] - Verify total_amount=8000000 & UTF-8 preserved',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_02 [Verify]: Saved order has total_amount=8000000 and UTF-8 address", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders.length).to.be.at.least(1);`,
          `    const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `    pm.expect(latest.total_amount).to.eql(8000000);`,
          `    pm.expect(latest.shipping_address).to.eql("Số 227/12 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM");`,
          `});`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_03'),
      makeReq({
        name: 'TC_CHK_03 - Valid short shipping_address ("Q1")',
        body: { total_amount: 4000000, shipping_address: 'Q1' },
        testScript: [
          `pm.test("TC_CHK_03: Short address accepted (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_04'),
      makeReq({
        name: 'TC_CHK_04 - Long shipping_address (300 chars, unlimited per README)',
        body: { total_amount: 4000000, shipping_address: longAddr300 },
        testScript: [
          `pm.test("TC_CHK_04: Long 300-char address accepted (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_04 [Verify] - Verify 300-char shipping_address preserved',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_04 [Verify]: Saved shipping_address length is 300", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders.length).to.be.at.least(1);`,
          `    const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `    pm.expect(latest.shipping_address).to.have.lengthOf(300);`,
          `});`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_05'),
      makeReq({
        name: 'TC_CHK_05 - Missing total_amount (Audited FR-08: server recomputes from cart)',
        body: { shipping_address: '123 Le Loi, Q1, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_05: Checkout succeeds (200/201) when omitting total_amount per FR-08", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_05 [Verify] - Server calculated total_amount === 4000000',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_05 [Verify]: Saved order total_amount equals cart total 4000000", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders.length).to.be.at.least(1);`,
          `    const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `    pm.expect(latest.total_amount).to.eql(4000000);`,
          `});`
        ]
      }),

      ...makeTamperAmountCase('TC_CHK_06', 'total_amount = 0 (zero boundary)', 0),
      ...makeTamperAmountCase('TC_CHK_07', 'total_amount = -1 (below zero boundary)', -1),
      ...makeTamperAmountCase('TC_CHK_08', 'total_amount = -500000 (large negative)', -500000),
      ...makeTamperAmountCase('TC_CHK_09', 'total_amount = 100.5 (decimal value)', 100.5),
      ...makeTamperAmountCase('TC_CHK_10', 'total_amount = "abc" (invalid string)', 'abc'),
      ...makeTamperAmountCase('TC_CHK_11', 'total_amount = "4000000" (numeric string)', '4000000'),
      ...makeTamperAmountCase('TC_CHK_12', 'total_amount = 1 (mismatched with cart 4000000)', 1),

      ...makeInvalidAddressOrBodyCase('TC_CHK_13', 'Missing shipping_address', { body: { total_amount: 4000000 } }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_14', 'Empty shipping_address ""', { body: { total_amount: 4000000, shipping_address: '' } }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_15', 'Whitespace-only shipping_address "   "', { body: { total_amount: 4000000, shipping_address: '   ' } }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_16', 'Null shipping_address', { body: { total_amount: 4000000, shipping_address: null } }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_17', 'Wrong type shipping_address (number 12345)', { body: { total_amount: 4000000, shipping_address: 12345 } }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_18', 'Empty JSON body {}', { body: {} }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_19', 'Malformed JSON body', { rawBody: '{"shipping_address": "123",' }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_20', 'Non-object JSON body: Array []', { rawBody: '[]' }),
      ...makeInvalidAddressOrBodyCase('TC_CHK_21', 'Non-object JSON body: String "hello"', { rawBody: '"hello"' })
    ]
  };

  // Folder 2: State Transitions (TC_CHK_22 - TC_CHK_30)
  const folderState = {
    name: '02 - State Transitions (TC_CHK_22 - TC_CHK_30)',
    item: [
      ...setupFreshUserSteps('tc_chk_22', { addCart: false }),
      makeReq({
        name: 'TC_CHK_22 - Checkout with empty cart must fail (400)',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_22: Empty cart checkout rejected with 400", function () { pm.response.to.have.status(400); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_22 [Verify] - No order created for empty cart',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_22 [Verify]: Order list remains empty", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders.length).to.eql(0);`,
          `});`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_23'),
      makeReq({
        name: 'TC_CHK_23 - Checkout transitions Populated Cart -> Order(pending) & Empty Cart',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_23: Checkout succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_23 [Verify 1] - Cart cleared after checkout (GET /api/cart)',
        method: 'GET',
        endpoint: '/api/cart',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_23 [Verify 1]: Cart must be empty after successful checkout", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const raw = pm.response.json();`,
          `    const cart = Array.isArray(raw) ? raw : (raw.cart || raw.items || []);`,
          `    pm.expect(cart).to.be.an("array").that.has.lengthOf(0);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_23 [Verify 2] - Created order has initial status="pending"',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_23 [Verify 2]: Created order has status='pending' and total_amount=4000000", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders.length).to.eql(1);`,
          `    pm.expect(orders[0].status).to.eql("pending");`,
          `    pm.expect(orders[0].total_amount).to.eql(4000000);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_24 - Sequential Double Checkout immediately after cart cleared rejected (400)',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_24: Second checkout on cleared cart must be rejected (400)", function () {`,
          `    pm.response.to.have.status(400);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_24 [Verify] - Still only 1 order in my-orders',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_24 [Verify]: Order count remains 1", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders.length).to.eql(1);`,
          `});`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_25', {
        cartItems: [
          { id: 5, name: 'Bàn phím cơ Keychron Q1', price: 4000000, quantity: 1 },
          { id: 5, name: 'Bàn phím cơ Keychron Q1', price: 4000000, quantity: 2 },
          { id: 4, name: 'Tai nghe AirPods Pro 2', price: 6000000, quantity: 1 }
        ]
      }),
      makeReq({
        name: 'TC_CHK_25 [Pre-check] - Cart merges duplicate product id=5 (FR-07)',
        method: 'GET',
        endpoint: '/api/cart',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_25 [Pre-check]: Duplicate item merged into 2 cart lines totaling qty 3+1", function () {`,
          `    const raw = pm.response.json();`,
          `    const cart = Array.isArray(raw) ? raw : (raw.cart || raw.items || []);`,
          `    pm.expect(cart).to.have.lengthOf(2);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_25 - Checkout merged cart (total 18,000,000)',
        body: { total_amount: 18000000, shipping_address: '123 Le Loi, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_25: Checkout succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_25 [Verify] - Order total_amount === 18000000',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_25 [Verify]: Saved order total_amount equals 18000000", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `    pm.expect(latest.total_amount).to.eql(18000000);`,
          `});`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_26'),
      makeReq({
        name: 'TC_CHK_26 [Step 1] - Checkout to create pending order',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, TP.HCM' },
        testScript: [
          `pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `const j = pm.response.json();`,
          `if (j.orderId || j.id) pm.collectionVariables.set("chk26_oid", String(j.orderId || j.id));`
        ]
      }),
      makeReq({
        name: 'TC_CHK_26 [Step 2] - Fetch orderId if omitted from checkout response',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `const raw = pm.response.json();`,
          `const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `pm.collectionVariables.set("chk26_oid", String(latest.id));`
        ]
      }),
      makeReq({
        name: 'TC_CHK_26 [Step 3] - User cancels pending order (PUT /api/orders/:id/cancel)',
        method: 'PUT',
        endpoint: '/api/orders/{{chk26_oid}}/cancel',
        body: {},
        testScript: [
          `pm.test("TC_CHK_26 [Step 3]: Canceling pending order succeeds (200)", function () { pm.response.to.have.status(200); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_26 [Step 4] - Verify order status is canceled',
        method: 'GET',
        endpoint: '/api/orders/{{chk26_oid}}',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_26 [Step 4]: Order status is canceled", function () {`,
          `    pm.response.to.have.status(200);`,
          `    pm.expect(pm.response.json().status).to.eql("canceled");`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_26 [Step 5] - Admin cannot transition canceled -> confirmed (FR-10 final state)',
        method: 'PUT',
        endpoint: '/api/admin/orders/{{chk26_oid}}/status',
        authBearerVar: 'chk_admin_token',
        body: { status: 'confirmed' },
        testScript: [
          `pm.test("TC_CHK_26 [Step 5]: Canceled is final state — transition rejected (400)", function () { pm.response.to.have.status(400); });`
        ]
      }),

      // TC_CHK_30 continues with chk26 user!
      makeReq({
        name: 'TC_CHK_30 [Step 1] - Add new item to cart after prior order canceled',
        endpoint: '/api/cart',
        body: DEFAULT_ITEM
      }),
      makeReq({
        name: 'TC_CHK_30 [Step 2] - Checkout creates independent second order',
        body: { total_amount: 4000000, shipping_address: '456 Nguyen Hue, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_30 [Step 2]: Second checkout succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_30 [Verify] - Order 1 still canceled, Order 2 is pending',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_30 [Verify]: Order 1 remains canceled and Order 2 is pending", function () {`,
          `    const raw = pm.response.json();`,
          `    const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `    pm.expect(orders).to.have.lengthOf(2);`,
          `    const o1 = orders.find(o => String(o.id) === pm.collectionVariables.get("chk26_oid"));`,
          `    const o2 = orders.find(o => String(o.id) !== pm.collectionVariables.get("chk26_oid"));`,
          `    pm.expect(o1.status).to.eql("canceled");`,
          `    pm.expect(o2.status).to.eql("pending");`,
          `});`
        ]
      }),

      // TC_CHK_27: confirmed cancel OK vs shipping cancel forbidden
      ...setupFreshUserSteps('tc_chk_27a'),
      makeReq({
        name: 'TC_CHK_27 [Order A - Step 1] - Checkout Order A',
        body: { total_amount: 4000000, shipping_address: 'Addr A' }
      }),
      makeReq({
        name: 'TC_CHK_27 [Order A - Step 2] - Capture Order A id',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `const orders = pm.response.json();`,
          `const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `pm.collectionVariables.set("chk27a_oid", String(latest.id));`
        ]
      }),
      makeReq({
        name: 'TC_CHK_27 [Order A - Step 3] - Admin sets Order A to confirmed',
        method: 'PUT',
        endpoint: '/api/admin/orders/{{chk27a_oid}}/status',
        authBearerVar: 'chk_admin_token',
        body: { status: 'confirmed' },
        testScript: [`pm.response.to.have.status(200);`]
      }),
      makeReq({
        name: 'TC_CHK_27 [Order A - Step 4] - User cancels confirmed Order A (allowed per FR-10)',
        method: 'PUT',
        endpoint: '/api/orders/{{chk27a_oid}}/cancel',
        body: {},
        testScript: [
          `pm.test("TC_CHK_27 [Order A]: User cancel on confirmed order succeeds (200)", function () { pm.response.to.have.status(200); });`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_27b'),
      makeReq({
        name: 'TC_CHK_27 [Order B - Step 1] - Checkout Order B',
        body: { total_amount: 4000000, shipping_address: 'Addr B' }
      }),
      makeReq({
        name: 'TC_CHK_27 [Order B - Step 2] - Capture Order B id',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `const orders = pm.response.json();`,
          `const latest = orders.reduce((m, o) => (o.id > m.id ? o : m), orders[0]);`,
          `pm.collectionVariables.set("chk27b_oid", String(latest.id));`
        ]
      }),
      makeReq({
        name: 'TC_CHK_27 [Order B - Step 3] - Admin sets Order B to confirmed',
        method: 'PUT',
        endpoint: '/api/admin/orders/{{chk27b_oid}}/status',
        authBearerVar: 'chk_admin_token',
        body: { status: 'confirmed' }
      }),
      makeReq({
        name: 'TC_CHK_27 [Order B - Step 4] - Admin sets Order B to shipping',
        method: 'PUT',
        endpoint: '/api/admin/orders/{{chk27b_oid}}/status',
        authBearerVar: 'chk_admin_token',
        body: { status: 'shipping' }
      }),
      makeReq({
        name: 'TC_CHK_27 [Order B - Step 5] - User tries to cancel shipping Order B (forbidden per FR-10)',
        method: 'PUT',
        endpoint: '/api/orders/{{chk27b_oid}}/cancel',
        body: {},
        testScript: [
          `pm.test("TC_CHK_27 [Order B]: User cannot cancel shipping order (400/403)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([400, 403]);`,
          `});`
        ]
      }),

      // TC_CHK_28: Failed checkout preserves cart
      ...setupFreshUserSteps('tc_chk_28'),
      makeReq({
        name: 'TC_CHK_28 [Step 1] - Failed checkout (empty shipping_address)',
        body: { total_amount: 4000000, shipping_address: '' },
        testScript: [
          `pm.test("TC_CHK_28 [Step 1]: Rejects empty address (400)", function () { pm.response.to.have.status(400); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_28 [Step 2] - Cart still intact after failed checkout',
        method: 'GET',
        endpoint: '/api/cart',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_28 [Step 2]: Cart still contains 1 item", function () {`,
          `    const raw = pm.response.json();`,
          `    const cart = Array.isArray(raw) ? raw : (raw.cart || raw.items || []);`,
          `    pm.expect(cart).to.have.lengthOf(1);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_28 [Step 3] - Valid checkout retry succeeds',
        body: { total_amount: 4000000, shipping_address: '789 Tran Hung Dao' },
        testScript: [
          `pm.test("TC_CHK_28 [Step 3]: Retry with valid address succeeds (200/201)", function () { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`
        ]
      }),

      // TC_CHK_29: Cross-user isolation
      ...setupFreshUserSteps('tc_chk_29a', { tokenVar: 'chk29a_token', uidVar: 'chk29a_uid' }),
      ...setupFreshUserSteps('tc_chk_29b', { addCart: false, tokenVar: 'chk29b_token', uidVar: 'chk29b_uid' }),
      makeReq({
        name: 'TC_CHK_29 [Step 1] - User B (empty cart) cannot checkout User A cart',
        authBearerVar: 'chk29b_token',
        body: { total_amount: 4000000, shipping_address: 'User B Addr' },
        testScript: [
          `pm.test("TC_CHK_29 [Step 1]: User B rejected (400)", function () { pm.response.to.have.status(400); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_29 [Step 2] - User A cart remains intact',
        method: 'GET',
        endpoint: '/api/cart',
        contentType: null,
        authBearerVar: 'chk29a_token',
        testScript: [
          `pm.test("TC_CHK_29 [Step 2]: User A cart still has 1 item", function () {`,
          `    const raw = pm.response.json();`,
          `    const cart = Array.isArray(raw) ? raw : (raw.cart || raw.items || []);`,
          `    pm.expect(cart).to.have.lengthOf(1);`,
          `});`
        ]
      })
    ]
  };

  // Folder 3: Security (TC_CHK_31 - TC_CHK_42)
  const algNoneToken = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJpZCI6MSwicm9sZSI6ImFkbWluIn0.';
  const tamperedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6InVzZXIifQ.invalid_signature_xyz';

  const folderSecurity = {
    name: '03 - Security SEC-01 to SEC-07 & FR-08 (TC_CHK_31 - TC_CHK_42)',
    item: [
      makeReq({
        name: 'TC_CHK_31 - SEC-02: Missing Authorization header',
        authBearerVar: null,
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [`pm.test("TC_CHK_31: Missing auth returns 401", function () { pm.response.to.have.status(401); });`]
      }),
      makeReq({
        name: 'TC_CHK_32 - SEC-02: Malformed Authorization header',
        rawAuthHeader: 'InvalidTokenFormat',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [`pm.test("TC_CHK_32: Malformed auth returns 401/403", function () { pm.expect(pm.response.code).to.be.oneOf([401, 403]); });`]
      }),
      makeReq({
        name: 'TC_CHK_33 - SEC-02: Tampered JWT signature',
        rawAuthHeader: `Bearer ${tamperedToken}`,
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [`pm.test("TC_CHK_33: Tampered JWT rejected (401/403)", function () { pm.expect(pm.response.code).to.be.oneOf([401, 403]); });`]
      }),
      makeReq({
        name: 'TC_CHK_34 - SEC-02: Unsigned JWT (alg=none)',
        rawAuthHeader: `Bearer ${algNoneToken}`,
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [`pm.test("TC_CHK_34: alg=none JWT rejected (401/403)", function () { pm.expect(pm.response.code).to.be.oneOf([401, 403]); });`]
      }),

      ...makeTamperAmountCase('TC_CHK_35', 'FR-08 Price Tampering: total_amount=1000 vs cart 4,000,000', 1000, 4000000),

      ...setupFreshUserSteps('tc_chk_36', {
        cartItems: [{ id: 5, name: 'Bàn phím cơ Keychron Q1', price: 1, quantity: 1 }]
      }),
      makeReq({
        name: 'TC_CHK_36 - FR-08 Cart Price Manipulation: item id=5 added with price=1 then checkout=1',
        body: { total_amount: 1, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.collectionVariables.set("chk_last_status", String(pm.response.code));`,
          `pm.test("TC_CHK_36: Rejects or recalculates from DB product price 4000000", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201, 400]);`,
          `});`
        ]
      }),
      ...checkTotalAmountTest('TC_CHK_36', 4000000),

      ...setupFreshUserSteps('tc_chk_37'),
      makeReq({
        name: 'TC_CHK_37 - IDOR/Mass Assignment: body contains user_id=1 (admin)',
        body: { user_id: 1, total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.collectionVariables.set("chk37_status", String(pm.response.code));`,
          `pm.expect(pm.response.code).to.be.oneOf([200, 201, 400]);`
        ]
      }),
      makeReq({
        name: 'TC_CHK_37 [Verify] - Order belongs to authenticated user, NOT user_id=1',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `if (Number(pm.collectionVariables.get("chk37_status")) !== 400) {`,
          `    pm.test("TC_CHK_37 [Verify]: Order user_id matches JWT user, not 1", function () {`,
          `        const raw = pm.response.json();`,
          `        const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `        pm.expect(orders.length).to.be.at.least(1);`,
          `        const uid = Number(pm.collectionVariables.get("chk_uid"));`,
          `        pm.expect(orders[0].user_id).to.eql(uid);`,
          `        pm.expect(orders[0].user_id).to.not.eql(1);`,
          `    });`,
          `} else { pm.test("TC_CHK_37: Rejected with 400", function(){ pm.expect(true).to.be.true; }); }`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_38'),
      makeReq({
        name: 'TC_CHK_38 - Mass Assignment: body contains status="delivered"',
        body: { status: 'delivered', total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.collectionVariables.set("chk38_status", String(pm.response.code));`,
          `pm.expect(pm.response.code).to.be.oneOf([200, 201, 400]);`
        ]
      }),
      makeReq({
        name: 'TC_CHK_38 [Verify] - Order status must start as "pending", NOT "delivered"',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `if (Number(pm.collectionVariables.get("chk38_status")) !== 400) {`,
          `    pm.test("TC_CHK_38 [Verify]: Created order status must be 'pending'", function () {`,
          `        const raw = pm.response.json();`,
          `        const orders = Array.isArray(raw) ? raw : (raw.orders || []);`,
          `        pm.expect(orders.length).to.be.at.least(1);`,
          `        pm.expect(orders[0].status).to.eql("pending");`,
          `    });`,
          `} else { pm.test("TC_CHK_38: Rejected with 400", function(){ pm.expect(true).to.be.true; }); }`
        ]
      }),

      // TC_CHK_39: IDOR cross-user access/cancel on order just created
      ...setupFreshUserSteps('tc_chk_39a', { tokenVar: 'chk39a_token', uidVar: 'chk39a_uid' }),
      makeReq({
        name: 'TC_CHK_39 [Step 1] - User A creates order',
        authBearerVar: 'chk39a_token',
        body: { total_amount: 4000000, shipping_address: 'User A Secret Addr' }
      }),
      makeReq({
        name: 'TC_CHK_39 [Step 2] - Capture User A orderId',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        authBearerVar: 'chk39a_token',
        testScript: [
          `const orders = pm.response.json();`,
          `pm.collectionVariables.set("chk39_oid", String(orders[0].id));`
        ]
      }),
      ...setupFreshUserSteps('tc_chk_39b', { addCart: false, tokenVar: 'chk39b_token', uidVar: 'chk39b_uid' }),
      makeReq({
        name: 'TC_CHK_39 [Step 3] - User B tries GET /api/orders/:id of User A (IDOR)',
        method: 'GET',
        endpoint: '/api/orders/{{chk39_oid}}',
        contentType: null,
        authBearerVar: 'chk39b_token',
        testScript: [
          `pm.test("TC_CHK_39 [Step 3]: User B blocked from viewing User A order (403/404)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([403, 404]);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_39 [Step 4] - User B tries PUT /api/orders/:id/cancel of User A (IDOR)',
        method: 'PUT',
        endpoint: '/api/orders/{{chk39_oid}}/cancel',
        authBearerVar: 'chk39b_token',
        body: {},
        testScript: [
          `pm.test("TC_CHK_39 [Step 4]: User B blocked from canceling User A order (403/404)", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([403, 404]);`,
          `});`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_40'),
      makeReq({
        name: 'TC_CHK_40 [Step 1] - SEC-04: Stored XSS payload in shipping_address',
        body: { total_amount: 4000000, shipping_address: "<script>alert('XSS')</script>" },
        testScript: [
          `pm.collectionVariables.set("chk40_status", String(pm.response.code));`,
          `pm.test("TC_CHK_40 [Step 1]: Does not crash with 500", function () { pm.expect(pm.response.code).to.not.eql(500); });`
        ]
      }),
      makeReq({
        name: 'TC_CHK_40 [Step 2] - Audited Verify: my-orders does not return raw <script>',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `if (Number(pm.collectionVariables.get("chk40_status")) !== 400) {`,
          `    pm.test("TC_CHK_40 [Step 2]: Stored shipping_address should not echo raw <script>", function () {`,
          `        const orders = pm.response.json();`,
          `        const addr = orders[0] ? orders[0].shipping_address : "";`,
          `        pm.expect(addr).to.not.include("<script>");`,
          `    });`,
          `} else { pm.test("TC_CHK_40: XSS rejected", function(){ pm.expect(true).to.be.true; }); }`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_41'),
      makeReq({
        name: 'TC_CHK_41 [Step 1] - SEC-05: SQL Injection in shipping_address',
        body: { total_amount: 4000000, shipping_address: "123 Le Loi'); DROP TABLE orders; --" },
        testScript: [
          `pm.test("TC_CHK_41 [Step 1]: No 500 or SQLITE_ERROR leaked", function () {`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `    pm.expect(pm.response.text()).to.not.match(/SQLITE_ERROR|syntax error/i);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_41 [Step 2] - Verify orders table intact',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_41 [Step 2]: orders table intact (200)", function () { pm.response.to.have.status(200); });`
        ]
      }),

      ...setupFreshUserSteps('tc_chk_42'),
      makeReq({
        name: 'TC_CHK_42 - Type/Object Injection ($gt, $ne) & no stack trace',
        body: { total_amount: { '$gt': 0 }, shipping_address: { '$ne': '' } },
        testScript: [
          `pm.test("TC_CHK_42: Rejects object injection (400)", function () { pm.response.to.have.status(400); });`,
          `pm.test("TC_CHK_42: No 500 or stack trace leaked", function () {`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `    pm.expect(pm.response.text()).to.not.match(/at\\s+\\S+\\s+\\(|node_modules|server\\.js/i);`,
          `});`
        ]
      })
    ]
  };

  // Folder 4: Schema Validation (TC_CHK_43 - TC_CHK_46)
  const folderSchema = {
    name: '04 - Schema Validation (TC_CHK_43 - TC_CHK_46)',
    item: [
      ...setupFreshUserSteps('tc_chk_43'),
      makeReq({
        name: 'TC_CHK_43 - Audited Checkout Response JSON Schema',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi, TP.HCM' },
        testScript: [
          `pm.test("TC_CHK_43: Status 200/201 & Content-Type application/json", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `});`,
          `pm.test("TC_CHK_43: Audited JSON Schema (message string, optional integer id/orderId, no secrets)", function () {`,
          `    const json = pm.response.json();`,
          `    pm.expect(json).to.be.an("object");`,
          `    pm.expect(json).to.have.property("message").that.is.a("string").and.not.empty;`,
          `    if (json.orderId !== undefined) pm.expect(json.orderId).to.be.a("number").and.at.least(1);`,
          `    if (json.id !== undefined) pm.expect(json.id).to.be.a("number").and.at.least(1);`,
          `    ["password", "SECRET_KEY", "reset_token"].forEach(k => pm.expect(json).to.not.have.property(k));`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_44 - Order Entity JSON Schema via GET /api/orders/my-orders',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_44: Created order matches database/orders schema", function () {`,
          `    pm.response.to.have.status(200);`,
          `    const orders = pm.response.json();`,
          `    pm.expect(orders).to.be.an("array").that.has.lengthOf.at.least(1);`,
          `    const o = orders[0];`,
          `    pm.expect(o).to.have.property("id").that.is.a("number");`,
          `    pm.expect(o).to.have.property("user_id").that.is.a("number");`,
          `    pm.expect(o).to.have.property("total_amount").that.is.a("number").and.at.least(1);`,
          `    pm.expect(o).to.have.property("status").that.is.oneOf(["pending","confirmed","shipping","delivered","canceled"]);`,
          `    pm.expect(o).to.have.property("shipping_address").that.is.a("string");`,
          `    pm.expect(o).to.have.property("created_at").that.is.a("string");`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_45A - Error JSON Schema (401 missing token)',
        authBearerVar: null,
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.test("TC_CHK_45A: 401 returns valid JSON error message", function () {`,
          `    pm.response.to.have.status(401);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `    const json = pm.response.json();`,
          `    pm.expect(json.error || json.message).to.be.a("string").and.not.empty;`,
          `});`
        ]
      }),
      ...setupFreshUserSteps('tc_chk_45b'),
      makeReq({
        name: 'TC_CHK_45B - Error JSON Schema (400 empty object)',
        body: {},
        testScript: [
          `pm.test("TC_CHK_45B: 400 returns valid JSON error message", function () {`,
          `    pm.response.to.have.status(400);`,
          `    pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");`,
          `    const json = pm.response.json();`,
          `    pm.expect(json.error || json.message).to.be.a("string").and.not.empty;`,
          `});`
        ]
      }),
      ...setupFreshUserSteps('tc_chk_46'),
      makeReq({
        name: 'TC_CHK_46 - Compatibility of Authorization + X-Student-Id: 23120183',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.test("TC_CHK_46: Both Authorization and X-Student-Id accepted (200/201)", function () {`,
          `    pm.expect(pm.request.headers.get("X-Student-Id")).to.eql("23120183");`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `});`
        ]
      })
    ]
  };

  // Folder 5: Extended Human Test Cases (TC_CHK_47 - TC_CHK_51)
  const folderExtended = {
    name: '05 - Extended Human Test Cases (TC_CHK_47 - TC_CHK_51)',
    item: [
      // TC_CHK_47: sequential baseline note (true parallel race executed by run-api2-special-tests.js)
      ...setupFreshUserSteps('tc_chk_47_seq'),
      makeReq({
        name: 'TC_CHK_47 [Baseline] - Sequential repeat checkout check (see run-api2-special-tests.js for Promise.all race)',
        body: { total_amount: 4000000, shipping_address: '123 Le Loi' },
        testScript: [`pm.expect(pm.response.code).to.be.oneOf([200, 201]);`]
      }),

      // TC_CHK_48: Price changed in DB after adding to cart, before checkout
      makeReq({
        name: 'TC_CHK_48 [Setup 1] - Admin creates temp product (price=1000000)',
        endpoint: '/api/products',
        authBearerVar: 'chk_admin_token',
        body: { name: 'Temp Price Check {{run_ts}}', price: 1000000, description: 'temp', imageUrl: '', category_id: 1 },
        testScript: [
          `pm.expect(pm.response.code).to.be.oneOf([200, 201]);`,
          `const j = pm.response.json();`,
          `if (j.id) pm.collectionVariables.set("chk48_pid", String(j.id));`
        ]
      }),
      makeReq({
        name: 'TC_CHK_48 [Setup 2] - Fetch temp product id if omitted',
        method: 'GET',
        endpoint: '/api/products',
        contentType: null,
        authBearerVar: null,
        testScript: [
          `const list = pm.response.json();`,
          `const found = list.find(p => p.name && p.name.includes("Temp Price Check")) || list[list.length - 1];`,
          `pm.collectionVariables.set("chk48_pid", String(found.id));`
        ]
      }),
      ...setupFreshUserSteps('tc_chk_48', { addCart: false }),
      makeReq({
        name: 'TC_CHK_48 [Step 1] - User adds temp product (price=1000000) to cart',
        endpoint: '/api/cart',
        body: { id: '{{chk48_pid}}', name: 'Temp Price Check', price: 1000000, quantity: 1 },
        rawBody: JSON.stringify({ id: 9999, name: 'Temp Price Check', price: 1000000, quantity: 1 }).replace('9999', '{{chk48_pid}}')
      }),
      makeReq({
        name: 'TC_CHK_48 [Step 2] - Admin updates product price to 2000000',
        method: 'PUT',
        endpoint: '/api/products/{{chk48_pid}}',
        authBearerVar: 'chk_admin_token',
        body: { name: 'Temp Price Check Updated', price: 2000000, description: 'temp', imageUrl: '', category_id: 1 },
        testScript: [`pm.response.to.have.status(200);`]
      }),
      makeReq({
        name: 'TC_CHK_48 [Step 3] - User checkouts after price change',
        body: { total_amount: 1000000, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.test("TC_CHK_48 [Step 3]: Checkout succeeds cleanly without 500", function () {`,
          `    pm.expect(pm.response.code).to.be.oneOf([200, 201, 400]);`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_48 [Verify] - Check saved order price consistency',
        method: 'GET',
        endpoint: '/api/orders/my-orders',
        contentType: null,
        testScript: [
          `pm.test("TC_CHK_48 [Verify]: Saved total_amount is consistent (1000000 or 2000000, valid number)", function () {`,
          `    const orders = pm.response.json();`,
          `    if (orders.length > 0) {`,
          `        pm.expect(orders[0].total_amount).to.be.oneOf([1000000, 2000000]);`,
          `    }`,
          `});`
        ]
      }),
      makeReq({
        name: 'TC_CHK_48 [Cleanup] - Admin deletes temp product',
        method: 'DELETE',
        endpoint: '/api/products/{{chk48_pid}}',
        contentType: null,
        authBearerVar: 'chk_admin_token'
      }),

      // TC_CHK_49: Product deleted by admin before checkout (stock=0 removed per README)
      makeReq({
        name: 'TC_CHK_49 [Setup 1] - Admin creates temp product to be deleted (price=500000)',
        endpoint: '/api/products',
        authBearerVar: 'chk_admin_token',
        body: { name: 'Temp Delete Check {{run_ts}}', price: 500000, description: 'temp', imageUrl: '', category_id: 1 }
      }),
      makeReq({
        name: 'TC_CHK_49 [Setup 2] - Capture temp product id',
        method: 'GET',
        endpoint: '/api/products',
        contentType: null,
        authBearerVar: null,
        testScript: [
          `const list = pm.response.json();`,
          `const found = list.find(p => p.name && p.name.includes("Temp Delete Check")) || list[list.length - 1];`,
          `pm.collectionVariables.set("chk49_pid", String(found.id));`
        ]
      }),
      ...setupFreshUserSteps('tc_chk_49', { addCart: false }),
      makeReq({
        name: 'TC_CHK_49 [Step 1] - User adds temp product to cart',
        endpoint: '/api/cart',
        rawBody: JSON.stringify({ id: 9999, name: 'Temp Delete Check', price: 500000, quantity: 1 }).replace('9999', '{{chk49_pid}}')
      }),
      makeReq({
        name: 'TC_CHK_49 [Step 2] - Admin deletes product before checkout',
        method: 'DELETE',
        endpoint: '/api/products/{{chk49_pid}}',
        contentType: null,
        authBearerVar: 'chk_admin_token',
        testScript: [`pm.response.to.have.status(200);`]
      }),
      makeReq({
        name: 'TC_CHK_49 [Step 3] - User checkouts with deleted product in cart (must reject 400, not 500)',
        body: { total_amount: 500000, shipping_address: '123 Le Loi' },
        testScript: [
          `pm.test("TC_CHK_49 [Step 3]: Deleted product in cart rejected with 400 (no orphan order, no 500)", function () {`,
          `    pm.response.to.have.status(400);`,
          `    pm.expect(pm.response.code).to.not.eql(500);`,
          `});`
        ]
      }),

      // TC_CHK_50: Large/Scientific Numeric Boundaries
      ...makeTamperAmountCase('TC_CHK_50A', 'total_amount = Number.MAX_SAFE_INTEGER (9007199254740991)', 9007199254740991, 4000000),
      ...makeTamperAmountCase('TC_CHK_50B', 'total_amount = 1e308 (extreme float)', 1e308, 4000000),
      ...makeTamperAmountCase('TC_CHK_50C', 'total_amount = 1e-7 (tiny scientific float)', 1e-7, 4000000)
    ]
  };

  return {
    name: 'API 2 - POST /api/checkout (FR-08)',
    item: [folderSetup, folderDomain, folderState, folderSecurity, folderSchema, folderExtended]
  };
}

module.exports = { buildApi2Folder };
