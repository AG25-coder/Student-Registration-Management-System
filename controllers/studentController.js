
const db = require('../config/db');

function validateStudent(data) {
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();

    if (!name || !email) {
        return 'Student name and email are required.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
    }

    return null;
}


// Register a new student

async function registerStudent(req, res) {
    const error = validateStudent(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const {
        name,
        dob,
        gender,
        email,
        phone,
        address,
        course
    } = req.body;

    try {
        const [result] = await db.execute(
            `INSERT INTO students
            (name, dob, gender, email, phone, address, course)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                dob || null,
                gender || 'Other',
                email.trim(),
                phone || null,
                address || null,
                course || null
            ]
        );

        res.status(201).json({
            message: 'Student registered successfully!',
            studentId: result.insertId
        });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This email address is already registered.'
            });
        }

        console.error('Registration error:', err);

        res.status(500).json({
            message: 'Unable to register student. Please try again.'
        });
    }
}


// Retrieve all student records

async function getAllStudents(req, res) {
    try {
        const [rows] = await db.execute(
            `SELECT student_id, name, dob, gender, email, phone, address, course
             FROM students
             ORDER BY student_id DESC`
        );

        res.json(rows);

    } catch (err) {
        console.error('Fetch error:', err);

        res.status(500).json({
            message: 'Unable to retrieve student records.'
        });
    }
}


// Update an existing student

async function updateStudent(req, res) {
    const error = validateStudent(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const {
        name,
        dob,
        gender,
        email,
        phone,
        address,
        course
    } = req.body;

    try {
        const [result] = await db.execute(
            `UPDATE students
             SET name = ?, dob = ?, gender = ?, email = ?,
                 phone = ?, address = ?, course = ?
             WHERE student_id = ?`,
            [
                name.trim(),
                dob || null,
                gender || 'Other',
                email.trim(),
                phone || null,
                address || null,
                course || null,
                req.params.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'Student record not found.'
            });
        }

        res.json({
            message: 'Student details updated successfully!'
        });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'This email address is already used by another student.'
            });
        }

        console.error('Update error:', err);

        res.status(500).json({
            message: 'Unable to update student record.'
        });
    }
}


// Delete a student record

async function deleteStudent(req, res) {
    try {
        const [result] = await db.execute(
            'DELETE FROM students WHERE student_id = ?',
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: 'Student record not found.'
            });
        }

        res.json({
            message: 'Student record deleted successfully!'
        });

    } catch (err) {
        console.error('Delete error:', err);

        res.status(500).json({
            message: 'Unable to delete student record.'
        });
    }
}


// Export controller functions

module.exports = {
    registerStudent,
    getAllStudents,
    updateStudent,
    deleteStudent
};
