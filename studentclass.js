const express = require('express');
const app = express();

app.use(express.json()); // to read JSON from Postman

//create a class student with name, rollno and age as properties and create an object of that class and send it as response to the client when the client makes a POST request to /data2 endpoint
class Student {
    constructor(name, roll, age) {
        this.name = name;
        this.roll = roll;
        this.age = age;
    }
}
//create an array to store the students
const students = [];

//create a POST endpoint to create a new student and add it to the students array
app.post('/students', (req, res) => {
    const { name, roll, age } = req.body;

    if (!name || !roll || !age) {
        return res.status(400).send("All fields required");
    }

    const newStudent = new Student(name, roll, age);
    students.push(newStudent);

    res.status(201).json(newStudent);
});
//create a GET endpoint to get all students
app.get('/students', (req, res) => {
    res.json(students);
});
//create a GET endpoint to get a student by roll number
app.get('/students/:roll', (req, res) => {
    const roll = req.params.roll;
    const student = students.find(s => s.roll === roll);
    if (!student) {
        return res.status(404).send("Student not found");
    }
    res.json(student);
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});