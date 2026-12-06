#!/usr/bin/env node
/**
 * Special tests for API 2 (POST /api/checkout) that cannot be represented
 * cleanly inside a strictly sequential Newman collection with fixed X-Student-Id:
 *   - TC_CHK_47: Parallel double-submit race condition (Promise.all)
 *   - TC_CHK_51: Header X-Student-Id manipulation (99999999, missing, SQLi)
 */
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const TS = Date.now();

async function apiCall(endpoint, { method = 'GET', token = null, body = null, studentId = '23120183', includeStudentHeader = true } = {}) {
  const headers = {};
  if (includeStudentHeader) headers['X-Student-Id'] = studentId;
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { json = null; }
  return { status: res.status, text, json };
}

async function setupUser(tag, withCart = true) {
  const email = `${tag}_${TS}@domain.com`;
  await apiCall('/api/register', {
    method: 'POST',
    body: { name: `Special ${tag}`, email, password: 'Password123!' }
  });
  const login = await apiCall('/api/login', {
    method: 'POST',
    body: { email, password: 'Password123!' }
  });
  const token = login.json.token;
  const userId = login.json.user.id;
  if (withCart) {
    await apiCall('/api/cart', {
      method: 'POST',
      token,
      body: { id: 5, name: 'Bàn phím cơ Keychron Q1', price: 4000000, quantity: 1 }
    });
  }
  return { token, userId, email };
}

async function run() {
  const results = [];

  // 1. TC_CHK_47: Parallel double-submit race condition
  const u47 = await setupUser('tc_chk_47_race', true);
  const [r1, r2] = await Promise.all([
    apiCall('/api/checkout', {
      method: 'POST',
      token: u47.token,
      body: { total_amount: 4000000, shipping_address: 'Race Address 123' }
    }),
    apiCall('/api/checkout', {
      method: 'POST',
      token: u47.token,
      body: { total_amount: 4000000, shipping_address: 'Race Address 123' }
    })
  ]);
  const orders47 = await apiCall('/api/orders/my-orders', { token: u47.token });
  const cart47 = await apiCall('/api/cart', { token: u47.token });
  const orderList47 = Array.isArray(orders47.json) ? orders47.json : [];
  const racePassed =
    ((r1.status === 200 || r1.status === 201) && r2.status === 400 ||
     (r2.status === 200 || r2.status === 201) && r1.status === 400) &&
    orderList47.length === 1;

  results.push({
    id: 'TC_CHK_47',
    title: 'Parallel double-submit race condition (Promise.all)',
    passed: racePassed,
    details: {
      req1Status: r1.status,
      req2Status: r2.status,
      createdOrdersCount: orderList47.length,
      remainingCartLength: Array.isArray(cart47.json) ? cart47.json.length : -1
    }
  });

  // 2. TC_CHK_51: Custom Header X-Student-Id manipulation
  const variants = [
    { subId: 'TC_CHK_51A', desc: 'Wrong X-Student-Id: 99999999', studentId: '99999999', includeStudentHeader: true },
    { subId: 'TC_CHK_51B', desc: 'Missing X-Student-Id header', includeStudentHeader: false },
    { subId: 'TC_CHK_51C', desc: "SQLi in X-Student-Id: ' OR 1=1 --", studentId: "' OR 1=1 --", includeStudentHeader: true }
  ];

  for (const v of variants) {
    const u = await setupUser(v.subId.toLowerCase(), true);
    const chk = await apiCall('/api/checkout', {
      method: 'POST',
      token: u.token,
      studentId: v.studentId,
      includeStudentHeader: v.includeStudentHeader,
      body: { total_amount: 4000000, shipping_address: 'Header Test Addr' }
    });
    const orders = await apiCall('/api/orders/my-orders', { token: u.token });
    const list = Array.isArray(orders.json) ? orders.json : [];
    const noSqlLeak = !/SQLITE_ERROR|syntax error/i.test(chk.text);
    const passed = (chk.status === 200 || chk.status === 201) && list.length === 1 && list[0].user_id === u.userId && noSqlLeak;
    results.push({
      id: v.subId,
      title: v.desc,
      passed,
      details: {
        checkoutStatus: chk.status,
        ordersCount: list.length,
        orderUserId: list[0] ? list[0].user_id : null,
        expectedJwtUserId: u.userId,
        noSqlLeak
      }
    });
  }

  console.log(JSON.stringify(results, null, 2));
  const reportPath = path.resolve(__dirname, '..', 'reports', 'api2-special-tests-result.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf8');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
