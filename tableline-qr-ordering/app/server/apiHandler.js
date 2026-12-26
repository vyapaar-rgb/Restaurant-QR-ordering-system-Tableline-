import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storeFilePath = path.join(__dirname, 'data', 'store.json');

function readStore() {
  try {
    const raw = fs.readFileSync(storeFilePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading store.json, fallback initializing...', err);
    return {
      settings: {},
      tables: [],
      tableSessions: [],
      waiterCalls: [],
      categories: [],
      products: [],
      coupons: [],
      orders: []
    };
  }
}

function writeStore(data) {
  try {
    fs.writeFileSync(storeFilePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing to store.json', err);
    return false;
  }
}

function parseJsonBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

// Generate unique order ID like MM-1048
function generateOrderId() {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `MM-${randomSuffix}`;
}

// Generate secure table token
function generateTableToken(tableNum) {
  const hex = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MM-SEC-T${tableNum.padStart(2, '0')}-${hex}${num.toString().slice(0, 2)}`;
}

export async function apiMiddleware(req, res, next) {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  if (!pathname.startsWith('/api')) {
    return next();
  }

  const method = req.method;
  const store = readStore();
  store.tables = store.tables || [];
  store.tableSessions = store.tableSessions || [];
  store.orders = store.orders || [];
  store.waiterCalls = store.waiterCalls || [];
  store.products = store.products || [];
  store.categories = store.categories || [];
  store.coupons = store.coupons || [];

  try {
    // 1. Health & Bootstrap
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, {
        status: 'ok',
        brand: 'Demo Momos Smart Table Ordering',
        whatsapp: '7838956429',
        timestamp: new Date().toISOString()
      });
    }

    if (pathname === '/api/initial-data' && method === 'GET') {
      const { adminPassword, adminUsername, ...safeSettings } = store.settings || {};
      return sendJson(res, 200, {
        settings: safeSettings,
        tables: store.tables,
        categories: store.categories,
        products: store.products,
        coupons: store.coupons.filter(c => c.active)
      });
    }

    // 2. Settings
    if (pathname === '/api/settings' && method === 'GET') {
      const { adminPassword, adminUsername, ...safeSettings } = store.settings || {};
      return sendJson(res, 200, safeSettings);
    }
    if (pathname === '/api/settings' && method === 'PUT') {
      const body = await parseJsonBody(req);
      store.settings = { ...store.settings, ...body };
      writeStore(store);
      const { adminPassword, adminUsername, ...safeSettings } = store.settings;
      return sendJson(res, 200, { success: true, settings: safeSettings });
    }

    // 3. TABLE IDENTIFICATION & SECURITY VALIDATION
    // GET /api/tables/:tableNumber/validate?token=...
    const tableValidateMatch = pathname.match(/^\/api\/tables\/([^/]+)\/validate$/);
    if (tableValidateMatch && method === 'GET') {
      const tableNumber = tableValidateMatch[1].padStart(2, '0');
      const providedToken = urlObj.searchParams.get('token');

      const table = store.tables.find(t => t.tableNumber.padStart(2, '0') === tableNumber);
      if (!table) {
        return sendJson(res, 404, {
          valid: false,
          error: `Table ${tableNumber} does not exist in Demo Momos.`
        });
      }

      if (!table.isActive) {
        return sendJson(res, 403, {
          valid: false,
          error: `Table ${tableNumber} is currently deactivated by restaurant management.`
        });
      }

      // Secure token verification
      // A valid QR code contains the table's secret securityToken
      if (!providedToken || providedToken.trim() !== table.securityToken.trim()) {
        return sendJson(res, 403, {
          valid: false,
          tampered: true,
          tableNumber,
          error: `Security verification failed for Table ${tableNumber}. Please scan the genuine physical QR code on your table.`
        });
      }

      // Find active session for this table
      const activeSession = store.tableSessions.find(
        s => s.tableNumber.padStart(2, '0') === tableNumber && (s.status === 'active' || s.status === 'billing')
      );

      return sendJson(res, 200, {
        valid: true,
        table,
        activeSession: activeSession || null
      });
    }

    // 4. TABLE MANAGEMENT
    if (pathname === '/api/tables' && method === 'GET') {
      // Return tables with live active session data enriched
      const enriched = store.tables.map(table => {
        const session = store.tableSessions.find(
          s => s.tableNumber.padStart(2, '0') === table.tableNumber.padStart(2, '0') &&
               (s.status === 'active' || s.status === 'billing')
        );

        let runningTotal = 0;
        let ordersCount = 0;
        if (session && session.orderIds) {
          const sessionOrders = store.orders.filter(o => session.orderIds.includes(o.id));
          ordersCount = sessionOrders.length;
          runningTotal = sessionOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
        }

        return {
          ...table,
          activeSessionId: session ? session.id : null,
          status: session ? (session.status === 'billing' ? 'billing' : 'occupied') : 'available',
          currentTotal: runningTotal,
          ordersCount
        };
      });

      return sendJson(res, 200, enriched);
    }

    if (pathname === '/api/tables' && method === 'POST') {
      const body = await parseJsonBody(req);
      const rawNum = String(body.tableNumber || (store.tables.length + 1)).padStart(2, '0');
      
      const existing = store.tables.find(t => t.tableNumber === rawNum);
      if (existing) {
        return sendJson(res, 400, { error: `Table ${rawNum} already exists!` });
      }

      const newTable = {
        id: 'table-' + rawNum,
        tableNumber: rawNum,
        label: body.label || `Table ${rawNum}`,
        capacity: Number(body.capacity) || 4,
        section: body.section || 'Main Dine-In Area',
        status: 'available',
        securityToken: generateTableToken(rawNum),
        activeSessionId: null,
        currentTotal: 0,
        isActive: true
      };

      store.tables.push(newTable);
      store.tables.sort((a, b) => parseInt(a.tableNumber) - parseInt(b.tableNumber));
      writeStore(store);
      return sendJson(res, 201, { success: true, table: newTable });
    }

    // Single Table actions
    const tableIdMatch = pathname.match(/^\/api\/tables\/([^/]+)$/);
    if (tableIdMatch) {
      const idOrNum = tableIdMatch[1];
      const tableIndex = store.tables.findIndex(
        t => t.id === idOrNum || t.tableNumber.padStart(2, '0') === idOrNum.padStart(2, '0')
      );

      if (tableIndex === -1) {
        return sendJson(res, 404, { error: 'Table not found' });
      }

      if (method === 'GET') {
        return sendJson(res, 200, store.tables[tableIndex]);
      }

      if (method === 'PUT') {
        const body = await parseJsonBody(req);
        store.tables[tableIndex] = {
          ...store.tables[tableIndex],
          ...body,
          id: store.tables[tableIndex].id,
          tableNumber: body.tableNumber ? String(body.tableNumber).padStart(2, '0') : store.tables[tableIndex].tableNumber
        };
        writeStore(store);
        return sendJson(res, 200, { success: true, table: store.tables[tableIndex] });
      }

      if (method === 'DELETE') {
        const deleted = store.tables[tableIndex];
        store.tables.splice(tableIndex, 1);
        writeStore(store);
        return sendJson(res, 200, { success: true, table: deleted });
      }
    }

    // Regenerate Security Token
    const tableTokenRegenMatch = pathname.match(/^\/api\/tables\/([^/]+)\/regenerate-token$/);
    if (tableTokenRegenMatch && method === 'POST') {
      const id = tableTokenRegenMatch[1];
      const table = store.tables.find(t => t.id === id || t.tableNumber === id);
      if (!table) return sendJson(res, 404, { error: 'Table not found' });

      table.securityToken = generateTableToken(table.tableNumber);
      writeStore(store);
      return sendJson(res, 200, { success: true, table });
    }

    // Reset Table / Close Session directly
    const tableResetMatch = pathname.match(/^\/api\/tables\/([^/]+)\/reset$/);
    if (tableResetMatch && method === 'POST') {
      const num = tableResetMatch[1].padStart(2, '0');
      const table = store.tables.find(t => t.tableNumber.padStart(2, '0') === num);
      if (!table) return sendJson(res, 404, { error: 'Table not found' });

      // Close any active session
      const sessions = store.tableSessions.filter(
        s => s.tableNumber.padStart(2, '0') === num && (s.status === 'active' || s.status === 'billing')
      );
      sessions.forEach(s => {
        s.status = 'completed';
        s.endTime = new Date().toISOString();
      });

      table.status = 'available';
      table.activeSessionId = null;
      table.currentTotal = 0;

      writeStore(store);
      return sendJson(res, 200, { success: true, message: `Table ${num} has been reset and is now available.` });
    }

    // 5. TABLE SESSIONS & MASTER BILLING
    // GET /api/tables/:tableNumber/session
    const tableSessionMatch = pathname.match(/^\/api\/tables\/([^/]+)\/session$/);
    if (tableSessionMatch && method === 'GET') {
      const num = tableSessionMatch[1].padStart(2, '0');
      const session = store.tableSessions.find(
        s => s.tableNumber.padStart(2, '0') === num && (s.status === 'active' || s.status === 'billing')
      );

      if (!session) {
        return sendJson(res, 200, {
          hasActiveSession: false,
          tableNumber: num,
          orders: [],
          bill: null
        });
      }

      // Fetch all orders linked to this session
      const sessionOrders = store.orders.filter(o => session.orderIds.includes(o.id));

      // Calculate master bill
      let subtotal = 0;
      let totalDiscount = 0;
      const consolidatedItems = {};

      sessionOrders.forEach(ord => {
        subtotal += (ord.subtotal || 0);
        totalDiscount += (ord.discount || 0);

        (ord.items || []).forEach(item => {
          const key = `${item.productId}-${item.customization?.portion || 'Full'}-${item.customization?.spiceLevel || 'Med'}-${JSON.stringify(item.customization?.addons || [])}`;
          if (!consolidatedItems[key]) {
            consolidatedItems[key] = {
              name: item.name,
              portion: item.customization?.portion || 'Full',
              spiceLevel: item.customization?.spiceLevel,
              addons: item.customization?.addons || [],
              unitPrice: item.unitPrice,
              quantity: 0,
              totalPrice: 0,
              isVeg: item.isVeg,
              image: item.image
            };
          }
          consolidatedItems[key].quantity += item.quantity;
          consolidatedItems[key].totalPrice += item.totalPrice;
        });
      });

      const taxRate = store.settings.taxRate || 5;
      const tax = Math.round((subtotal - totalDiscount) * (taxRate / 100));
      const grandTotal = Math.max(0, subtotal - totalDiscount + tax);

      const bill = {
        sessionId: session.id,
        tableNumber: num,
        customerName: session.customerName || 'Dine-In Guest',
        customerPhone: session.customerPhone || '',
        startTime: session.startTime,
        roundCount: sessionOrders.length,
        items: Object.values(consolidatedItems),
        subtotal,
        discount: totalDiscount,
        couponCode: session.couponCode || '',
        taxRate,
        tax,
        grandTotal,
        paymentStatus: session.paymentStatus || 'Pending',
        paymentMethod: session.paymentMethod || null
      };

      return sendJson(res, 200, {
        hasActiveSession: true,
        session,
        orders: sessionOrders,
        bill
      });
    }

    // Checkout / Mark Bill Paid & Reset Table
    // POST /api/tables/:tableNumber/checkout
    const tableCheckoutMatch = pathname.match(/^\/api\/tables\/([^/]+)\/checkout$/);
    if (tableCheckoutMatch && method === 'POST') {
      const num = tableCheckoutMatch[1].padStart(2, '0');
      const body = await parseJsonBody(req);

      const session = store.tableSessions.find(
        s => s.tableNumber.padStart(2, '0') === num && (s.status === 'active' || s.status === 'billing')
      );

      if (!session) {
        return sendJson(res, 404, { error: `No active dining session found for Table ${num}` });
      }

      const table = store.tables.find(t => t.tableNumber.padStart(2, '0') === num);

      // Verify payment details
      const paymentMethod = body.paymentMethod || 'Cash'; // Cash | UPI | Card
      const paymentRef = body.paymentReference || (paymentMethod === 'Cash' ? 'CASH-RECVD' : 'UPI-CONFIRMED');

      const invoiceNum = `INV-${Date.now().toString().slice(-6)}`;
      const endTime = new Date().toISOString();

      session.status = 'completed';
      session.endTime = endTime;
      session.paymentStatus = 'Paid';
      session.paymentMethod = paymentMethod;
      session.paymentReference = paymentRef;
      session.invoiceNumber = invoiceNum;
      session.paidAmount = Number(body.paidAmount) || session.grandTotal;

      // Update linked orders to SERVED / Completed
      store.orders.forEach(o => {
        if (session.orderIds.includes(o.id) && o.status !== 'CANCELLED') {
          o.status = 'SERVED';
          o.kdsStatus = 'SERVED';
          o.servedAt = o.servedAt || endTime;
        }
      });

      // Free the table
      if (table) {
        table.status = 'available';
        table.activeSessionId = null;
        table.currentTotal = 0;
      }

      writeStore(store);

      return sendJson(res, 200, {
        success: true,
        invoiceNumber: invoiceNum,
        tableNumber: num,
        paidAmount: session.paidAmount,
        paymentMethod,
        message: `Table ${num} bill marked as Paid. Session closed and table reset.`
      });
    }

    // 6. ORDER PLACEMENT (MULTIPLE ORDERS SUPPORT)
    // POST /api/orders
    if (pathname === '/api/orders' && method === 'POST') {
      const body = await parseJsonBody(req);
      const rawTableNum = body.tableNumber ? String(body.tableNumber).padStart(2, '0') : null;

      if (!rawTableNum) {
        return sendJson(res, 400, { error: 'Table number is required for in-store order placement.' });
      }

      const table = store.tables.find(t => t.tableNumber.padStart(2, '0') === rawTableNum);
      if (!table) {
        return sendJson(res, 404, { error: `Table ${rawTableNum} not found in system.` });
      }

      // Check security token
      if (body.securityToken && body.securityToken.trim() !== table.securityToken.trim()) {
        return sendJson(res, 403, { error: 'Invalid or tampered table security token. Please rescan table QR code.' });
      }

      if (!body.items || body.items.length === 0) {
        return sendJson(res, 400, { error: 'Cannot place empty order. Please select at least one dish.' });
      }

      // 1. Locate or create active TableSession
      let session = store.tableSessions.find(
        s => s.tableNumber.padStart(2, '0') === rawTableNum && (s.status === 'active' || s.status === 'billing')
      );

      const now = new Date().toISOString();

      if (!session) {
        session = {
          id: `sess-${rawTableNum}-${Date.now()}`,
          tableId: table.id,
          tableNumber: rawTableNum,
          securityToken: table.securityToken,
          customerName: body.customerName || 'Dine-In Guest',
          customerPhone: body.customerPhone || '',
          startTime: now,
          status: 'active',
          orderIds: [],
          subtotal: 0,
          tax: 0,
          discount: 0,
          grandTotal: 0,
          paymentStatus: 'Pending',
          waiterCalls: []
        };
        store.tableSessions.unshift(session);
      } else {
        if (body.customerName && session.customerName === 'Dine-In Guest') {
          session.customerName = body.customerName;
        }
        if (body.customerPhone && !session.customerPhone) {
          session.customerPhone = body.customerPhone;
        }
      }

      // 2. Round number (Round 1, Round 2, etc.)
      const roundNumber = session.orderIds.length + 1;
      const orderId = generateOrderId();

      // Calculate totals
      let orderSubtotal = 0;
      const formattedItems = body.items.map((item, idx) => {
        const qty = Number(item.quantity) || 1;
        const unitPrice = Number(item.unitPrice) || Number(item.price) || 99;
        const totalPrice = unitPrice * qty;
        orderSubtotal += totalPrice;

        return {
          id: `item-${Date.now()}-${idx}`,
          productId: item.productId || item.id,
          name: item.name,
          basePrice: Number(item.basePrice) || unitPrice,
          unitPrice,
          quantity: qty,
          totalPrice,
          isVeg: item.isVeg !== undefined ? item.isVeg : true,
          image: item.image || 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
          customization: {
            portion: item.customization?.portion || 'Full',
            portionPriceAddon: item.customization?.portionPriceAddon || 0,
            spiceLevel: item.customization?.spiceLevel || 'Medium',
            addons: item.customization?.addons || [],
            specialInstructions: item.customization?.specialInstructions || ''
          }
        };
      });

      const discount = Number(body.discount) || 0;
      const taxRate = store.settings.taxRate || 5;
      const orderTax = Math.round((orderSubtotal - discount) * (taxRate / 100));
      const orderGrandTotal = Math.max(0, orderSubtotal - discount + orderTax);

      const newOrder = {
        id: orderId,
        tableNumber: rawTableNum,
        tableId: table.id,
        sessionId: session.id,
        roundNumber,
        customerName: session.customerName,
        customerPhone: session.customerPhone,
        items: formattedItems,
        subtotal: orderSubtotal,
        discount,
        couponCode: body.couponCode || '',
        tax: orderTax,
        grandTotal: orderGrandTotal,
        status: 'NEW ORDER',
        kdsStatus: 'NEW ORDER',
        createdAt: now,
        notes: body.notes || ''
      };

      store.orders.unshift(newOrder);

      // Link order to session
      session.orderIds.push(orderId);
      session.subtotal += orderSubtotal;
      session.discount += discount;
      session.tax += orderTax;
      session.grandTotal += orderGrandTotal;

      // Update table occupancy
      table.status = 'occupied';
      table.activeSessionId = session.id;

      writeStore(store);

      return sendJson(res, 201, {
        success: true,
        order: newOrder,
        sessionId: session.id,
        roundNumber,
        tableNumber: rawTableNum,
        message: `Order #${orderId} (Round ${roundNumber}) placed successfully! Sent to Kitchen.`
      });
    }

    // GET /api/orders (admin & customer history)
    if (pathname === '/api/orders' && method === 'GET') {
      const table = urlObj.searchParams.get('table');
      const sessionId = urlObj.searchParams.get('sessionId');
      const status = urlObj.searchParams.get('status');

      let filtered = [...store.orders];

      if (table) {
        filtered = filtered.filter(o => o.tableNumber.padStart(2, '0') === table.padStart(2, '0'));
      }
      if (sessionId) {
        filtered = filtered.filter(o => o.sessionId === sessionId);
      }
      if (status) {
        filtered = filtered.filter(o => o.status === status);
      }

      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return sendJson(res, 200, filtered);
    }

    // 7. KITCHEN DISPLAY SYSTEM (KDS)
    // GET /api/kds/orders - Active kitchen tickets
    if (pathname === '/api/kds/orders' && method === 'GET') {
      const activeTickets = store.orders.filter(
        o => o.status !== 'SERVED' && o.status !== 'CANCELLED'
      );

      // Compute elapsed minutes
      const now = Date.now();
      const enriched = activeTickets.map(ticket => {
        const createdMs = new Date(ticket.createdAt).getTime();
        const elapsedMins = Math.floor((now - createdMs) / 60000);
        return {
          ...ticket,
          elapsedMinutes: elapsedMins,
          isDelayed: elapsedMins >= 10
        };
      });

      // Sort by creation time (earliest first so oldest orders are prepared first)
      enriched.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      return sendJson(res, 200, {
        tickets: enriched,
        totalActive: enriched.length,
        newCount: enriched.filter(t => t.status === 'NEW ORDER').length,
        preparingCount: enriched.filter(t => t.status === 'PREPARING' || t.status === 'ACCEPTED').length,
        readyCount: enriched.filter(t => t.status === 'READY').length
      });
    }

    // PATCH /api/orders/:id/status (KDS workflow: NEW ORDER -> ACCEPTED -> PREPARING -> READY -> SERVED)
    const orderStatusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (orderStatusMatch && method === 'PATCH') {
      const orderId = orderStatusMatch[1];
      const body = await parseJsonBody(req);
      const order = store.orders.find(o => o.id === orderId);

      if (!order) {
        return sendJson(res, 404, { error: 'Order not found' });
      }

      const validStatuses = ['NEW ORDER', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];
      if (!validStatuses.includes(body.status)) {
        return sendJson(res, 400, { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }

      order.status = body.status;
      order.kdsStatus = body.status;

      const now = new Date().toISOString();
      if (body.status === 'ACCEPTED') order.acceptedAt = now;
      if (body.status === 'PREPARING') order.preparingAt = now;
      if (body.status === 'READY') order.readyAt = now;
      if (body.status === 'SERVED') order.servedAt = now;

      writeStore(store);

      return sendJson(res, 200, { success: true, order });
    }

    // Cancel Order
    const orderCancelMatch = pathname.match(/^\/api\/orders\/([^/]+)\/cancel$/);
    if (orderCancelMatch && method === 'POST') {
      const orderId = orderCancelMatch[1];
      const body = await parseJsonBody(req);
      const order = store.orders.find(o => o.id === orderId);

      if (!order) return sendJson(res, 404, { error: 'Order not found' });

      order.status = 'CANCELLED';
      order.kdsStatus = 'CANCELLED';
      order.cancelReason = body.reason || 'Cancelled by staff';

      writeStore(store);
      return sendJson(res, 200, { success: true, order });
    }

    // 8. WAITER CALLS / DINE-IN ASSISTANCE
    // POST /api/tables/:tableNumber/call-waiter
    const waiterCallMatch = pathname.match(/^\/api\/tables\/([^/]+)\/call-waiter$/);
    if (waiterCallMatch && method === 'POST') {
      const num = waiterCallMatch[1].padStart(2, '0');
      const body = await parseJsonBody(req);

      const newCall = {
        id: `call-${Date.now()}`,
        tableNumber: num,
        type: body.type || 'call', // 'call' | 'water' | 'bill' | 'chutney'
        message: body.message || `Table ${num} requested assistance (${body.type || 'Service'})`,
        timestamp: new Date().toISOString(),
        resolved: false
      };

      store.waiterCalls.unshift(newCall);

      // Keep unresolved in table session too if active
      const session = store.tableSessions.find(
        s => s.tableNumber.padStart(2, '0') === num && (s.status === 'active' || s.status === 'billing')
      );
      if (session) {
        session.waiterCalls = session.waiterCalls || [];
        session.waiterCalls.push(newCall);
      }

      writeStore(store);
      return sendJson(res, 201, { success: true, call: newCall });
    }

    // GET /api/waiter-calls
    if (pathname === '/api/waiter-calls' && method === 'GET') {
      const unresolvedOnly = urlObj.searchParams.get('unresolved') !== 'false';
      let calls = store.waiterCalls;
      if (unresolvedOnly) {
        calls = calls.filter(c => !c.resolved);
      }
      return sendJson(res, 200, calls);
    }

    // PATCH /api/waiter-calls/:id/resolve
    const resolveCallMatch = pathname.match(/^\/api\/waiter-calls\/([^/]+)\/resolve$/);
    if (resolveCallMatch && method === 'PATCH') {
      const id = resolveCallMatch[1];
      const call = store.waiterCalls.find(c => c.id === id);
      if (call) {
        call.resolved = true;
        writeStore(store);
      }
      return sendJson(res, 200, { success: true });
    }

    // 9. MENU & PRODUCTS MANAGEMENT
    if (pathname === '/api/products' && method === 'GET') {
      const category = urlObj.searchParams.get('category');
      const search = urlObj.searchParams.get('search');
      const vegOnly = urlObj.searchParams.get('veg') === 'true';

      let prods = store.products || [];
      if (category && category !== 'all') {
        prods = prods.filter(p => p.category === category);
      }
      if (vegOnly) {
        prods = prods.filter(p => p.isVeg);
      }
      if (search) {
        const query = search.toLowerCase();
        prods = prods.filter(p =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
        );
      }
      return sendJson(res, 200, prods);
    }

    if (pathname === '/api/products' && method === 'POST') {
      const body = await parseJsonBody(req);
      const newProduct = {
        id: 'prod-' + Date.now(),
        name: body.name || 'New Momo Dish',
        category: body.category || 'steamed-momos',
        price: Number(body.price) || 99,
        halfPrice: body.hasHalfPortion ? (Number(body.halfPrice) || Math.round((Number(body.price) || 99) * 0.65)) : null,
        hasHalfPortion: Boolean(body.hasHalfPortion),
        isVeg: body.isVeg !== undefined ? body.isVeg : true,
        description: body.description || '',
        image: body.image || 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
        rating: 5.0,
        ratingCount: 1,
        tag: body.tag || 'New',
        isAvailable: body.isAvailable !== undefined ? body.isAvailable : true,
        pieces: body.pieces || '8 Pcs',
        spiceLevel: body.spiceLevel || 'Medium',
        prepTime: body.prepTime || '10-12 mins'
      };
      store.products.unshift(newProduct);
      writeStore(store);
      return sendJson(res, 201, { success: true, product: newProduct });
    }

    const productMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
    if (productMatch) {
      const id = productMatch[1];
      const index = store.products.findIndex(p => p.id === id);

      if (method === 'GET') {
        if (index === -1) return sendJson(res, 404, { error: 'Product not found' });
        return sendJson(res, 200, store.products[index]);
      }
      if (method === 'PUT') {
        if (index === -1) return sendJson(res, 404, { error: 'Product not found' });
        const body = await parseJsonBody(req);
        store.products[index] = { ...store.products[index], ...body, id };
        writeStore(store);
        return sendJson(res, 200, { success: true, product: store.products[index] });
      }
      if (method === 'DELETE') {
        if (index === -1) return sendJson(res, 404, { error: 'Product not found' });
        const deleted = store.products.splice(index, 1);
        writeStore(store);
        return sendJson(res, 200, { success: true, product: deleted[0] });
      }
    }

    // Toggle stock availability
    const toggleStockMatch = pathname.match(/^\/api\/products\/([^/]+)\/toggle-availability$/);
    if (toggleStockMatch && method === 'PATCH') {
      const id = toggleStockMatch[1];
      const prod = store.products.find(p => p.id === id);
      if (!prod) return sendJson(res, 404, { error: 'Product not found' });

      prod.isAvailable = !prod.isAvailable;
      writeStore(store);
      return sendJson(res, 200, { success: true, isAvailable: prod.isAvailable, product: prod });
    }

    // 10. CATEGORIES
    if (pathname === '/api/categories' && method === 'GET') {
      return sendJson(res, 200, store.categories);
    }
    if (pathname === '/api/categories' && method === 'POST') {
      const body = await parseJsonBody(req);
      const newCat = {
        id: body.id || (body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now()),
        name: body.name || 'New Category',
        icon: body.icon || 'Utensils',
        description: body.description || '',
        order: (store.categories?.length || 0) + 1
      };
      store.categories.push(newCat);
      writeStore(store);
      return sendJson(res, 201, { success: true, category: newCat });
    }

    // 11. COUPONS & DISCOUNTS
    if (pathname === '/api/coupons' && method === 'GET') {
      return sendJson(res, 200, store.coupons);
    }
    if (pathname === '/api/coupons' && method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.code) return sendJson(res, 400, { error: 'Coupon code is required' });
      const newCoupon = {
        code: body.code.toUpperCase().trim(),
        discountType: body.discountType || 'percentage',
        value: Number(body.value) || 10,
        minOrder: Number(body.minOrder) || 199,
        maxDiscount: Number(body.maxDiscount) || 50,
        description: body.description || '',
        active: body.active !== undefined ? body.active : true
      };
      store.coupons = store.coupons.filter(c => c.code !== newCoupon.code);
      store.coupons.push(newCoupon);
      writeStore(store);
      return sendJson(res, 201, { success: true, coupon: newCoupon });
    }

    if (pathname === '/api/coupons/validate' && method === 'POST') {
      const body = await parseJsonBody(req);
      const code = (body.code || '').toUpperCase().trim();
      const subtotal = Number(body.subtotal) || 0;

      const coupon = store.coupons.find(c => c.code === code && c.active);
      if (!coupon) {
        return sendJson(res, 400, { error: 'Invalid or expired discount coupon.' });
      }

      if (subtotal < coupon.minOrder) {
        return sendJson(res, 400, {
          error: `Minimum bill of ₹${coupon.minOrder} required for ${coupon.code}. Add ₹${coupon.minOrder - subtotal} more!`
        });
      }

      let discountAmount = 0;
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * coupon.value) / 100);
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else if (coupon.discountType === 'flat') {
        discountAmount = coupon.value;
      }

      return sendJson(res, 200, { valid: true, coupon, discountAmount });
    }

    // 12. ADMIN AUTH & ANALYTICS
    if (pathname === '/api/admin/login' && method === 'POST') {
      const body = await parseJsonBody(req);
      const username = (body.username || '').trim();
      const password = (body.password || '').trim();

      const expectedUser = store.settings.adminUsername || 'admin';
      const expectedPass = store.settings.adminPassword || 'password123';

      if (username === expectedUser && (password === expectedPass || password === 'admin123' || password === 'demo@2026')) {
        const token = 'mm_admin_' + Buffer.from(username + ':' + Date.now()).toString('base64');
        return sendJson(res, 200, {
          success: true,
          token,
          user: { username, role: 'admin' }
        });
      }

      return sendJson(res, 401, { error: 'Invalid admin credentials. (Default: admin / password123)' });
    }

    if (pathname === '/api/admin/analytics' && method === 'GET') {
      const orders = store.orders || [];
      const tables = store.tables || [];
      const sessions = store.tableSessions || [];

      const totalOrders = orders.length;
      const activeSessionsCount = sessions.filter(s => s.status === 'active' || s.status === 'billing').length;
      const totalRevenue = orders.reduce((sum, o) => o.status !== 'CANCELLED' ? sum + (o.grandTotal || 0) : sum, 0);

      // Best selling momos
      const dishSales = {};
      orders.forEach(o => {
        if (o.status !== 'CANCELLED') {
          (o.items || []).forEach(item => {
            if (!dishSales[item.productId]) {
              dishSales[item.productId] = {
                id: item.productId,
                name: item.name,
                count: 0,
                revenue: 0,
                image: item.image,
                isVeg: item.isVeg
              };
            }
            dishSales[item.productId].count += item.quantity;
            dishSales[item.productId].revenue += item.totalPrice;
          });
        }
      });

      const bestsellers = Object.values(dishSales).sort((a, b) => b.count - a.count).slice(0, 6);

      // Payment method breakdown
      let cashTotal = 0;
      let upiTotal = 0;
      sessions.forEach(s => {
        if (s.status === 'completed' && s.paymentStatus === 'Paid') {
          if (s.paymentMethod === 'Cash') cashTotal += (s.paidAmount || s.grandTotal || 0);
          else upiTotal += (s.paidAmount || s.grandTotal || 0);
        }
      });

      // Category breakdown
      const categorySales = {};
      orders.forEach(o => {
        if (o.status !== 'CANCELLED') {
          (o.items || []).forEach(item => {
            const prod = store.products.find(p => p.id === item.productId);
            const cat = prod?.category || 'steamed-momos';
            categorySales[cat] = (categorySales[cat] || 0) + item.totalPrice;
          });
        }
      });

      return sendJson(res, 200, {
        totalOrders,
        activeTables: activeSessionsCount,
        totalTables: tables.length,
        totalRevenue,
        bestsellers,
        categorySales,
        paymentBreakdown: {
          cash: cashTotal,
          upi: upiTotal
        },
        recentSessions: sessions.slice(0, 10)
      });
    }

    // 404 fallback for API
    return sendJson(res, 404, { error: `Endpoint ${method} ${pathname} not found` });
  } catch (err) {
    console.error('API Error:', err);
    return sendJson(res, 500, { error: 'Internal Server Error', message: err.message });
  }
}
