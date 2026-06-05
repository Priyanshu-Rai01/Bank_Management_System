const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const accountRoutes = require("./routes/accounts");

app.use("/accounts", accountRoutes);

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});