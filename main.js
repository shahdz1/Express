// 1. What is the Node.js Event Loop?
// Event Loop allows to handle asynchronous operations without blocking the main thread it decides when callbacks can be executed

// 2. What is Libuv and What Role Does It Play in Node.js?
// it is a cross-platform C library used by Node.js to handle asynchronous operations
// It provides the Event Loop and manages the Thread Pool

// 3. How Does Node.js Handle Asynchronous Operations Under the Hood?
// it uses the Event Loop and Libuv to handle asynchronous operations 
//and some operations are handled by the operating system

// 4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
// Call Stack: Executes synchronous code
// Event Queue: Stores callbacks waiting to be executed
// Event Loop: it decides when to execute callbacks from the Event Queue based on the Call Stack state

// 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size? 
// The Thread Pool is a group of background threads provided by libuv
// the default size is 4 threads and we can change it using the UV_THREADPOOL_SIZE 

// 6. How Does Node.js Handle Blocking and Non-Blocking Code Execution?
// Blocking Code: Stops the execution of other code until the current operation finishes
// Non-Blocking Code: Allows Node.js to continue executing other code while waiting for an operation to finish



const express = require('express');
const fs = require("node:fs");
const app = express();
const PORT = 3000;
app.use(express.json());

app.post("/user", (req, res) => {
    const { name, email, age } = req.body;
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));
    const id = Object.keys(users).length + 1
    const existEmail = Object.values(users).find(user => user.email === email);
    if (existEmail) {
        res.status(400).json({ message: " Email already exists" })
        return res.end();
    }
    users[id] = { name, email, age };
    fs.writeFile("users.json", JSON.stringify(users), (err) => {
        if (err) {
            res.status(500).json({ message: "can't add user" })
            return res.end()
        }
        res.status(200).json({ message: "user added successfully" })
        return res.end();
    })
})

app.patch("/user/:id", (req, res) => {
    const id = req.params.id;
    const { name, email, age } = req.body;
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));
    const existEmail = Object.values(users).find(user => user.email === email);
    if (existEmail) {
        res.status(400).json({ message: " Email already exists" })
        return res.end();
    }
    if (!users[id]) {
        res.status(404).json({ message: "user not found" })
        return res.end()
    }
    users[id] = {
        ...users[id],
        name: name ?? users[id].name,
        email: email ?? users[id].email,
        age: age ?? users[id].age
    }
    fs.writeFile("users.json", JSON.stringify(users), (err) => {
        if (err) {
            res.status(500).json({ message: "can't update user" })
            return res.end()
        }
        res.status(200).json({ message: "user updated successfully" })
        return res.end();
    })

})

app.delete("/user{/:id}", (req, res) => {
    const id = req.params.id || req.body.id;
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"))
    if (!users[id]) {
        res.status(404).json({ message: "user not found" })
        return res.end()
    }
    delete users[id];
    fs.writeFile("users.json", JSON.stringify(users), (err) => {
        if (err) {
            res.status(500).json({ message: "can't delete user" })
            return res.end()
        }
        res.status(200).json({ message: "user deleted successfully" })
        res.end()
    })
})

app.get("/user/getByName", (req, res) => {
    const name = req.query.name;
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));
    const user = Object.values(users).find(user => user.name === name);
    if (!user) {
        res.status(404).json(({ message: "user not found" }))
        return res.end();
    }
    res.status(200).json({ user })
})

app.get("/user", (req, res) => {
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));
    if (!users) {
        res.status(404).json(({ message: "there are no users" }))
        return res.end();
    }
    res.status(200).json({ users })
})

app.get("/user/filter", (req, res) => {
    const minAge = req.query.minAge;
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));
    const filteredUsers = Object.values(users).filter(user => user.age >= minAge);
    if (!filteredUsers.length) {
        res.status(404).json(({ message: "no users with this age" }))
        return res.end();
    }
    res.status(200).json({ users: filteredUsers })
})

app.get("/user/:id", (req, res) => {
    const id = req.params.id;
    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));

    if (!users[id]) {
        res.status(404).json(({ message: "user not found" }))
        return res.end();
    }
    res.status(200).json({ user: users[id] })
})

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});