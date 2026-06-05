const express = require("express");
const router = express.Router();
const db = require("../db");

// CREATE ACCOUNT
router.post("/create", (req, res) => {

    const { name, email, balance } = req.body;

    const sql =
        "INSERT INTO accounts (name, email, balance) VALUES (?, ?, ?)";

    db.query(sql, [name, email, balance], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: "Account Created Successfully"
        });
    });
});

// GET ALL ACCOUNTS
router.get("/", (req, res) => {

    db.query("SELECT * FROM accounts", (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});

// DEPOSIT MONEY
router.put("/deposit/:id", (req, res) => {

    const id = req.params.id;
    const amount = parseFloat(req.body.amount);

    // Update balance
    const updateSql =
        "UPDATE accounts SET balance = balance + ? WHERE id = ?";

    db.query(updateSql, [amount, id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        // Store transaction history
        const transactionSql =
            "INSERT INTO transactions (account_id, type, amount) VALUES (?, ?, ?)";

        db.query(transactionSql, [id, "Deposit", amount]);

        res.json({
            message: "Money Deposited Successfully"
        });
    });
});

// WITHDRAW MONEY
router.put("/withdraw/:id", (req, res) => {

    const id = req.params.id;
    const amount = parseFloat(req.body.amount);

    // Check balance first
    const checkSql =
        "SELECT balance FROM accounts WHERE id = ?";

    db.query(checkSql, [id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        const currentBalance = result[0].balance;

        if (currentBalance < amount) {

            return res.status(400).json({
                message: "Insufficient Balance"
            });
        }

        // Update balance
        const updateSql =
            "UPDATE accounts SET balance = balance - ? WHERE id = ?";

        db.query(updateSql, [amount, id], (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            // Store transaction history
            const transactionSql =
                "INSERT INTO transactions (account_id, type, amount) VALUES (?, ?, ?)";

            db.query(transactionSql, [id, "Withdraw", amount]);

            res.json({
                message: "Money Withdrawn Successfully"
            });
        });
    });
});

// GET TRANSACTION HISTORY
router.get("/transactions/:id", (req, res) => {

    const id = req.params.id;

    const sql =
        "SELECT * FROM transactions WHERE account_id = ? ORDER BY created_at DESC";

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});

module.exports = router;