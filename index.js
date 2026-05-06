// const http = require('http');
// const port = process.env.PORT || 3000;

// const server = http.createServer((req, res) => {
//   res.setHeader('Content-Type', 'application/json');

//   if (req.url === '/' && req.method === 'GET') {
//     res.statusCode = 200;
//     res.end(JSON.stringify({ message: 'Welcome to Node.js!' }));
//   } else if (req.url === '/about' && req.method === 'GET') {
//     res.statusCode = 200;
//     res.end(JSON.stringify({ message: 'This is the about page.' }));
//   } else if (req.url === '/time' && req.method === 'GET') {
//     res.statusCode = 200;
//     res.end(JSON.stringify({ serverTime: new Date().toISOString() }));
//   } else {
//     res.statusCode = 404;
//     res.end(JSON.stringify({ error: 'Page not found' }));
//   }
// });

// server.listen(port, () => {
//   console.log(`Server running at http://localhost:${port}/`);
// });




//https://nodeapi1-20a2.onrender.com -> API main url link


//require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

// DB connection
const pool = new Pool({
  connectionString:"postgresql://saravanan:U_p5xWpLhYQlb1fynRBu4Q@masked-bear-11951.jxf.gcp-europe-west1.cockroachlabs.cloud:26257/defaultdb?sslmode=verify-full", //process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: true,
  },
});

// Create table (run once on start)
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name STRING,
      email STRING UNIQUE
    )
  `);
  console.log("Table ready");
}

initDB();

// =======================
// CREATE MobileData (POST)
// =======================
app.post("/saveMobileData", async (req, res) => {
  try {
    const {name,model,price,storage,battery,color,ram,imei,status} = req.body;

    const result = await pool.query(
      `INSERT INTO mobiles 
       (name, model, price, storage, battery, color, ram, imei, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [name, model, price, storage, battery, color, ram, imei, status]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// =======================
// READ ALL (GET) -> for Admin screen
// =======================
app.get("/AllAvailableMobile", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM mobiles ");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =======================
// READ ALL (GET) -> user screen
// =======================
app.get("/UserAvailableMobile", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM mobiles WHERE status = 'yes'");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// =======================
// UPDATE Mobile Stock by ID
// =======================
app.put("/UpdateMobileStock", async (req, res) => {
  try {
    const { id, status } = req.body;

    const result = await pool.query(
      "UPDATE mobiles SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mobile not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// =======================
// get (app version)
// =======================
app.get("/appVersions", async (req, res) => {
  res.json({ version: "1" });
});






// =======================
// CREATE (POST)
// =======================
app.post("/users", async (req, res) => {
  try {
    const { name, email } = req.body;

    const result = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
      [name, email]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// =======================
// READ ALL (GET)
// =======================
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM Customers");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// READ ONE (GET)
// =======================
app.get("/users/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// UPDATE (PUT)
// =======================
app.put("/users/:id", async (req, res) => {
  try {
    const { name, email } = req.body;

    const result = await pool.query(
      "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *",
      [name, email, req.params.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// DELETE
// =======================
app.delete("/users/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE id = $1", [req.params.id]);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
