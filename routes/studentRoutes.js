const express = require('express');
const router = express.Router();
const {
    registerStudent,
    getAllStudents,
    updateStudent,
    deleteStudent
} = require('../controllers/studentController');

router.get('/', getAllStudents);
router.post('/register', registerStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;
