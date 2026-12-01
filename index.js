const express = require('express');
const pool = require('./db');

const app = express();
const PORT = 3003;
const cors = require('cors'); 

app.use(cors());
app.use(express.json());

// CREATE - Register a new student
app.post('/api/students', async (req, res) => {
    const { name, email, studentId, course, mealPlan } = req.body;

    if (!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({
            error: "All the fields are required!"
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO students (name, email, student_id, course, meal_plan)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *;`,
            [name, email, studentId, course, mealPlan]
        );

        res.status(201).json({
            message: "Student registered successfully",
            student: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: "Email or StudentId already exists"
            });
        }
        res.status(500).json({ error: error.message });
    }
});

// READ ALL - Get all students info/list
app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM students ORDER BY id ASC;'
        );
        res.status(200).json({
            count: result.rows.length,
            students: result.rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE - Update student info using studentId (students.student_id)
app.put('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;
    const { name, email, course, mealPlan } = req.body;

    try {
        const result = await pool.query(
            `UPDATE students
             SET name = COALESCE($1, name),
                 email = COALESCE($2, email),
                 course = COALESCE($3, course),
                 meal_plan = COALESCE($4, meal_plan)
             WHERE student_id = $5
             RETURNING *;`,
            [name, email, course, mealPlan, studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: `Student with studentId '${studentId}' not found.`
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: "Email already belongs to another student."
            });
        }
        res.status(500).json({ error: error.message });
    }
});

// DELETE - Delete student using studentId (students.student_id)
app.delete('/api/students/:studentId', async (req, res) => {
    const { studentId } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM students
             WHERE student_id = $1
             RETURNING *;`,
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: `Student with studentId '${studentId}' not found.`
            });
        }

        res.status(200).json({
            message: "Student deleted successfully",
            student: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}`);
});