const express = require("express");
const router = express.Router();

//****ROUTES FOR USERS */
//Index 
router.get("/", (req, res) => {
    res.send("GET for users");
})

//Show
router.get("/:id", (req, res) => {
    res.send("GET for user id");
})

//POST
router.get("/", (req, res) => {
    res.send("POST for users");
})

//DELETE
router.get("/:id", (req, res) => {
    res.send("DELETE for user id");
})

module.exports = router;