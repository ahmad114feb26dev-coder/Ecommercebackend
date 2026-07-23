const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "hellohashmi74@gmail.com",
        pass: "epkdkkiwoejmebea"
    }
});

module.exports = transporter;