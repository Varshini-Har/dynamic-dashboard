const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'data.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      street_address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      country TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      product TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity >= 1),
      unit_price REAL NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    )
  `);
});

app.get('/api/meta/countries', (_req, res) => {
  res.json([
    'United States',
    'Canada',
    'Australia',
    'Singapore',
    'Hong Kong',
  ]);
});

app.get('/api/meta/products', (_req, res) => {
  res.json([
    'Fiber Internet 300 Mbps',
    '5GUnlimited Mobile Plan',
    'Fiber Internet 1 Gbps',
    'Business Internet 500 Mbps',
    'VoIP Corporate Package',
  ]);
});

app.get('/api/meta/statuses', (_req, res) => {
  res.json(['Pending', 'In progress', 'Completed']);
});

app.get('/api/meta/creators', (_req, res) => {
  res.json([
    'Mr. Michael Harris',
    'Mr. Ryan Cooper',
    'Ms. Olivia Carter',
    'Mr. Lucas Martin',
  ]);
});

app.post('/api/orders', (req, res) => {
  const {
    customer,
    order,
  } = req.body;

  if (
    !customer ||
    !order ||
    !customer.first_name ||
    !customer.last_name ||
    !customer.email ||
    !customer.phone ||
    !customer.street_address ||
    !customer.city ||
    !customer.state ||
    !customer.postal_code ||
    !customer.country
  ) {
    return res.status(400).json({ message: 'Missing required customer fields' });
  }

  if (
    !order.product ||
    typeof order.quantity !== 'number' ||
    order.quantity < 1 ||
    typeof order.unit_price !== 'number' ||
    !order.status ||
    !order.created_by
  ) {
    return res.status(400).json({ message: 'Missing or invalid order fields' });
  }

  const total_amount = order.quantity * order.unit_price;
  const created_at = new Date().toISOString();

  db.serialize(() => {
    db.run(
      `
      INSERT INTO customers (
        first_name, last_name, email, phone,
        street_address, city, state, postal_code, country
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        customer.first_name,
        customer.last_name,
        customer.email,
        customer.phone,
        customer.street_address,
        customer.city,
        customer.state,
        customer.postal_code,
        customer.country,
      ],
      function (err) {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Failed to create customer' });
        }

        const customerId = this.lastID;

        db.run(
          `
          INSERT INTO orders (
            customer_id, product, quantity, unit_price,
            total_amount, status, created_by, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
          [
            customerId,
            order.product,
            order.quantity,
            order.unit_price,
            total_amount,
            order.status,
            order.created_by,
            created_at,
          ],
          function (orderErr) {
            if (orderErr) {
              console.error(orderErr);
              return res.status(500).json({ message: 'Failed to create order' });
            }

            res.status(201).json({
              id: this.lastID,
              customer_id: customerId,
              total_amount,
              created_at,
            });
          }
        );
      }
    );
  });
});

app.get('/api/orders', (_req, res) => {
  db.all(
    `
    SELECT
      o.id as order_id,
      o.product,
      o.quantity,
      o.unit_price,
      o.total_amount,
      o.status,
      o.created_by,
      o.created_at,
      c.id as customer_id,
      c.first_name,
      c.last_name,
      c.email,
      c.phone,
      c.street_address,
      c.city,
      c.state,
      c.postal_code,
      c.country
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    ORDER BY o.created_at DESC
  `,
    [],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to fetch orders' });
      }
      res.json(rows);
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

