const pool = require('../config/database.js');

async function findUserByEmail(email){
    const result = await pool.query("select id, email, password_hash, created_at, from users where email = $1",
        [email]

    )
    return result.rows[0] || null;
}

async function createUser(){
    const result = pool.query(
        " INSERT INTO users (email, password_hash) values ($1,$2) returning id, email, created_at",
        [email, passwordHash]
    )
    return result.rows[0];
};

module.exports = {
    findUserByEmail, createUser
};