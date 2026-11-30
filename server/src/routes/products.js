const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET all products
router.get("/", async(req, res) => {
    try {
        const [products] = await db.query("SELECT * FROM products");
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET product by ID
router.get("/:id", async(req, res) => {
    try {
        const [product] = await db.query(
            "SELECT * FROM products WHERE id = ?", [req.params.id]
        );

        if (product.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE product
router.post("/", async(req, res) => {
    try {
        const { name, description, price, stock } = req.body;

        const [result] = await db.query(
            "INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)", [name, description, price, stock]
        );

        res.status(201).json({
            message: "Product added successfully",
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE product
router.put("/:id", async(req, res) => {
    try {
        const { name, description, price, stock } = req.body;

        const [result] = await db.query(
            "UPDATE products SET name = ?, description = ?, price = ?, stock = ? WHERE id = ?", [name, description, price, stock, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ message: "Product updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE product
router.delete("/:id", async(req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM products WHERE id = ?", [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;