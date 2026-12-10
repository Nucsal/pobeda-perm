const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/pages/index.html")
});

router.get("/about", (req, res) => {
    res.sendFile(__dirname + "/public/pages/about.html")
})

router.get("/policy", (req, res) => {
    res.sendFile(__dirname + "/public/pages/policy.html")
})

router.get("/useful-info", (req, res) => {
    res.sendFile(__dirname + "/public/pages/useful-info.html")
})

router.get("/useful-info/pasportnyy-stol.php", (req, res) => {
    res.sendFile(__dirname + "/public/pages/pasportnyy-stol.html")
})

router.get("/useful-info/instruktsiya_po_pozharnoy_bezopasnosti.php", (req, res) => {
    res.sendFile(__dirname + "/public/pages/instruktsiya_po_pozharnoy_bezopasnosti.html")
})

router.get("/useful-info/pravila_prozhivaniya_v_mnogokvartirnyh_domah.php", (req, res) => {
    res.sendFile(__dirname + "/public/pages/pravila_prozhivaniya_v_mnogokvartirnyh_domah.html")
})

router.get("/useful-info/doma-v-upravlenii.php", (req, res) => {
    res.sendFile(__dirname + "/public/pages/doma-v-upravlenii.html")
})

router.get("/useful-info/kozyrki.php", (req, res) => {
    res.sendFile(__dirname + "/public/pages/kozyrki.html")
})

router.get("/useful-info/vdgo.php", (req, res) => {
    res.sendFile(__dirname + "/public/pages/vdgo.html")
})

router.get("/auth", (req, res) => {
    res.sendFile(__dirname + "/public/pages/auth.html")
});

router.get("/auth/forgot_password", (req, res) => {
    res.sendFile(__dirname + "/public/pages/forgot_password.html");
})

router.get("/request", (req, res) => {
    res.sendFile(__dirname + "/public/pages/request.html")
});

module.exports = router;