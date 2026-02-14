require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

const GST = 0.08;

app.get("/", (req, res) => {
  res.send("Food POS Backend Running");
});

app.get("/product/:barcode", (req, res) => {
  db.query("SELECT * FROM products WHERE barcode=?", [req.params.barcode], (err, result) => {
    res.json(result[0]);
  });
});

app.post("/create-bill", (req, res) => {
  const { items } = req.body;

  let subtotal = 0;
  items.forEach(i => subtotal += i.price * i.quantity);

  const gst = subtotal * GST;
  const total = subtotal + gst;

  db.query(
    "INSERT INTO bills (subtotal, gst, total) VALUES (?, ?, ?)",
    [subtotal, gst, total],
    () => res.json({ total })
  );
});

app.listen(5000);
