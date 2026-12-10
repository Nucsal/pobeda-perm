require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const session = require("express-session");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const crypto = require("node:crypto");

const server = express();

server.use(express.static(__dirname + "/public", {index:false}));
server.use(express.json());


const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
})

server.set('trust proxy', 1);

server.use(session({
    secret: process.env.SECRET_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: {secure: true}
}));

const conn = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
});

const getRouter = require("./router");
server.use("/", getRouter);

server.get("/personal", CheckAuth, (req, res) => {
    res.sendFile(__dirname + "/public/pages/personal.html")
});

function CheckAuth(req, res, next) {
    if (req.session.user) {
        next()
    } else {
        res.redirect("/auth");
    }
};

function RememberMe(checkbox, req, id, login) {
    try {
        if (checkbox === true) req.session.cookie.maxAge = 1000 * 60 * 60 * 24 * 30;
        else req.session.cookie.maxAge = null;

        req.session.user = { id, login }
        return req.session.user;
    } catch (error) {
        console.log(error)
        return;
    }
};

server.post("/auth/login", async (req, res) => {
    try {
        const {login, password, checkbox} = req.body;

        if (!login || !password) {
            return res.status(400).send({message:"Введите номер лицевого счета и пароль"})
        }

        const [results] = await conn.query("select * from users where login_user = ?", [login]);

        if (results.length == 0) {
            return res.status(404).send({message: "Пользователь не найден"});
        }

        const user = results[0];
        const userPassword = user.password_user;
        const isMatch = await bcrypt.compare(password, userPassword);
        if (!isMatch) {
            return res.status(401).send({message: "Некорректный логин или пароль"});
        }

        RememberMe(checkbox, req, user.id_user, login);
        console.log(req.session.user)
        return res.status(200).send({message: "Успешная авторизация", redirect: "/"})
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.post("/auth/registration", async (req, res) => {
    try {
        const {login, password, checkbox} = req.body;

        if (!login || !password) {
            return res.status(400).send({message:"Введите номер лицевого счета и пароль"})
        }

        const [userExists] = await conn.query("select * from users where login_user = ?", [login])

        if (userExists.length > 0) {
            return res.status(409).send({message: "Пользователь с таким лицевым счетом уже существует в базе данных"})
        }
        const hashPassword = await bcrypt.hash(password, 10)
        const [result] = await conn.query("insert into users (login_user, password_user) value (?, ?)", [login, hashPassword])

        RememberMe(checkbox, req, result.insertId, login);
        console.log(req.session.user)
        return res.status(200).send({message: "Успешная регистрация \nВНИМАНИЕ! \nРЕГИСТРАЦИЯ ВСКОРЕ БУДЕТ УДАЛЕНА", redirect: "/"});
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.get("/api/logoutButtonRender", (req, res) => {
    try {
        let isUserAuthorized = false;
        if (req.session.user) isUserAuthorized = true;
        return res.send({isUserAuthorized});
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.get("/logout", (req, res) => {
    try {
        req.session.destroy(err => {
            if (err) {
                return res.status(500).send({message: "Ошибка выхода"})
            }
            res.redirect("/")
        })
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.post("/forgotPassword", async (req, res) => {
    try {
        const login = req.body.userLogin;
        const tempPassword = crypto.randomBytes(12).toString("base64url");

        if (!login || login.length != 11) {
            console.log(login);
            return res.status(400).send({message: "Укажите корректный лицевой счет"});
        };

        const [result] = await conn.query("select * from users where login_user = ?", [login]);
        if (result.length == 0) {
            return res.status(404).send({message: "Пользователь не найден"});
        };

        const email = result[0].email_user;
        if (email == null) {
            return res.status(404).send({message:"Электронная почта не найдена"});
        };
        
        const hashPassword = await bcrypt.hash(tempPassword, 10);
        await conn.query("update users set password_user = ? where login_user = ?", [hashPassword, login]);
        console.log(tempPassword)
        await transport.sendMail({
            from: process.env.MAIL_FROM,
            to: email,
            subject: "Ваш временный пароль",
            text: `Ваш временный пароль ${tempPassword}. \n Вы можете сменить его в личном кабинете`
        });

        return res.send({message:"Если аккаунт с таким лицевым счетом существует, то временный пароль отправлен на почту", redirect: "/auth"});
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.get("/request/getUserData", async (req, res) => {
    try {
        const [results] = await conn.query("select login_user, email_user, phone_number_user from users where id_user = ?", [req.session.user.id])
        
        if (results.length == 0) {
            return res.status(404).json({ message: "Пользователь не найден" });
        }

        return res.json(results[0]);
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.post("/request/send", async (req, res) => {
    try {
        const {header, address, description, personalAccount, room, date, time, person, phoneNumber, email} = req.body;
        await conn.query("insert into service_requests (header, address_request, room, description_request, date_request, time_request, personal_account, contact_person, phone_number_request, email_request) values (?,?,?,?,?,?,?,?,?,?)", [header, address, room, description, date, time, personalAccount, person, phoneNumber, email]);
        return res.status(200).send({message: "Заявка успешно отправлена"});
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.get("/personal/getUserData", async (req, res) => {
    try {
        const [results] = await conn.query("select email_user, phone_number_user from users where id_user = ?", [req.session.user.id])
        
        if (results.length == 0) {
            return res.status(404).json({ message: "Пользователь не найден, попробуйте перезагрузить страницу" });
        }

        return res.json(results[0]);
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.post("/personal/changeEmail", async (req, res) => {
    try {
        const email = req.body.email;
        const [results] = await conn.query("select email_user from users where email_user = ?", [email]);
        if (results.length == 0) {
            await conn.query("update users set email_user = ? where id_user = ?", [email, req.session.user.id])
            return res.status(200).send({message: "Электронная почта изменена успешно"})
        } else {
            return res.status(409).send({message: "Пользователь с такой электронной почтой уже существует в базе данных"})
        }
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.post("/personal/changePhoneNumber", async (req, res) => {
    try {
        const phoneNumber = req.body.phoneNumber;
        const [results] = await conn.query("select phone_number_user from users where phone_number_user = ?", [phoneNumber]);
        if (results.length == 0) {
            await conn.query("update users set phone_number_user = ? where id_user = ?", [phoneNumber, req.session.user.id])
            return res.status(200).send({message: "Номер телефона успешно изменен"})
        } else {
            return res.status(409).send({message: "Пользователь с таким номером телефона уже существует в базе данных"})
        }
    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.post("/personal/changePassword", async (req, res) => {
    try {
        const id = req.session.user.id;
        const {currentPassword, newPassword, newPasswordConfirmation} = req.body;
        if (newPassword != newPasswordConfirmation) {
            return res.status(400).send({message: "Новый пароль и подтверждение несовпадают"});
        }

        const [user] = await conn.query("select password_user from users where id_user = ?", [id]);
        if (user.length == 0) {
            return res.status(404).send({message: "Пользователь не найден"});
        }

        const userPassword = user[0].password_user;

        const isMatch = await bcrypt.compare(currentPassword, userPassword);
        if (!isMatch) {
            return res.status(409).send({message: "Текущий пароль введен неверно"});
        }

        const hashPassword = await bcrypt.hash(newPassword,10)
        const [result] = await conn.query("update users set password_user = ? where id_user = ?", [hashPassword, id])
        return res.send({message: "Пароль успешно изменен"});

    } catch (error) {
        console.log(error)
        return res.status(500).send({message: "Ошибка сервера"})
    }
});

server.use((req, res) => {
    res.status(404).sendFile(__dirname + "/public/pages/error_404.html");
});

const PORT = process.env.PORT;
server.listen(PORT, () => {
    console.log(`Сервер успешно запущен на ${PORT} порту`);
});
