
let editingStudentId = null;

const studentForm = document.getElementById('studentForm');
const tableBody = document.getElementById('studentTableBody');
const formMessage = document.getElementById('formMessage');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

function showMessage(message, type = '') {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}

function getFormData() {
    return {
        name: document.getElementById('name').value.trim(),
        dob: document.getElementById('dob').value,
        gender: document.getElementById('gender').value || 'Other',
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        course: document.getElementById('course').value.trim(),
        address: document.getElementById('address').value.trim()
    };
}

function updateStatistics(students) {
    document.getElementById('totalStudents').textContent = students.length;

    document.getElementById('maleStudents').textContent =
        students.filter(s => (s.gender || '').toLowerCase() === 'male').length;

    document.getElementById('femaleStudents').textContent =
        students.filter(s => (s.gender || '').toLowerCase() === 'female').length;

    document.getElementById('otherStudents').textContent =
        students.filter(s => (s.gender || '').toLowerCase() === 'other').length;
}

function addCell(row, value) {
    const cell = document.createElement('td');

    cell.textContent =
        value === null || value === undefined || value === '' ? '—' : value;

    row.appendChild(cell);
}

function formatDate(value) {
    if (!value) return '—';

    const date = String(value).slice(0, 10);

    return date === '0000-00-00' ? '—' : date;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

async function loadStudents() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="9" class="empty-state">Loading student records...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/students');
        const students = await response.json();

        if (!response.ok) {
            throw new Error(students.message || 'Could not load records.');
        }

        updateStatistics(students);
        renderStudents(students);

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    ${escapeHtml(error.message)}
                </td>
            </tr>
        `;

        updateStatistics([]);
        document.getElementById('recordCount').textContent = '0 records';
    }
}

function renderStudents(students) {
    const term = document.getElementById('searchInput')
        .value.trim().toLowerCase();

    const filtered = students.filter(student =>
        String(student.student_id).includes(term) ||
        String(student.name || '').toLowerCase().includes(term)
    );

    tableBody.innerHTML = '';

    document.getElementById('recordCount').textContent =
        `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`;

    if (!filtered.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">No student records found.</td>
            </tr>
        `;
        return;
    }

    filtered.forEach(student => {
        const row = document.createElement('tr');

        const studentDetails = [
            student.student_id,
            student.name,
            formatDate(student.dob),
            student.gender,
            student.email,
            student.phone,
            student.course,
            student.address
        ];

        studentDetails.forEach(value => addCell(row, value));

        const actions = document.createElement('td');

        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'edit-btn';
        edit.textContent = 'Edit';
        edit.dataset.id = student.student_id;

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'delete-btn';
        del.textContent = 'Delete';
        del.dataset.id = student.student_id;

        actions.append(edit, del);
        row.appendChild(actions);
        tableBody.appendChild(row);
    });
}

function resetForm(clearMessage = true) {
    studentForm.reset();
    editingStudentId = null;

    submitBtn.textContent = 'Register Student';
    cancelEditBtn.classList.add('hidden');

    document.getElementById('formHeading').textContent =
        'Student Registration';

    if (clearMessage) showMessage('');
}

studentForm.addEventListener('submit', async event => {
    event.preventDefault();

    if (!studentForm.reportValidity()) return;

    const data = getFormData();
    const wasEditing = editingStudentId !== null;

    submitBtn.disabled = true;

    showMessage(wasEditing ? 'Updating student...' : 'Registering student...');

    try {
        const response = await fetch(
            wasEditing
                ? `/api/students/${editingStudentId}`
                : '/api/students/register',
            {
                method: wasEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Request failed.');
        }

        showMessage(
            wasEditing
                ? result.message
                : `${result.message} Student ID: ${result.studentId}`,
            'success'
        );

        resetForm(false);
        await loadStudents();

    } catch (error) {
        showMessage(error.message, 'error');

    } finally {
        submitBtn.disabled = false;
    }
});

studentForm.addEventListener('reset', () => {
    setTimeout(() => {
        if (editingStudentId === null) showMessage('');
    }, 0);
});

document.getElementById('resetBtn').addEventListener('click', () => {
    resetForm();
});

cancelEditBtn.addEventListener('click', () => {
    resetForm();
});

document.getElementById('refreshBtn').addEventListener('click', loadStudents);
document.getElementById('searchInput').addEventListener('input', loadStudents);

tableBody.addEventListener('click', async event => {
    const editButton = event.target.closest('.edit-btn');
    const deleteButton = event.target.closest('.delete-btn');

    if (editButton) {
        try {
            const response = await fetch('/api/students');
            const students = await response.json();

            if (!response.ok) {
                throw new Error(students.message || 'Unable to load student.');
            }

            const student = students.find(
                s => String(s.student_id) === editButton.dataset.id
            );

            if (!student) {
                throw new Error('Student record not found.');
            }

            editingStudentId = student.student_id;

            document.getElementById('name').value = student.name || '';
            document.getElementById('dob').value =
                formatDate(student.dob) === '—' ? '' : formatDate(student.dob);
            document.getElementById('gender').value = student.gender || '';
            document.getElementById('email').value = student.email || '';
            document.getElementById('phone').value = student.phone || '';
            document.getElementById('course').value = student.course || '';
            document.getElementById('address').value = student.address || '';

            submitBtn.textContent = 'Update Student';
            cancelEditBtn.classList.remove('hidden');

            document.getElementById('formHeading').textContent =
                'Update Student Details';

            showMessage(`You are editing student ID ${student.student_id}.`);

            document.getElementById('registration').scrollIntoView({
                behavior: 'smooth'
            });

        } catch (error) {
            alert(error.message);
        }
    }

    if (deleteButton) {
        const id = deleteButton.dataset.id;

        if (!confirm(
            `Are you sure you want to delete student record #${id}? This action cannot be undone.`
        )) return;

        deleteButton.disabled = true;

        try {
            const response = await fetch(`/api/students/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Delete failed.');
            }

            await loadStudents();

        } catch (error) {
            alert(error.message);
            deleteButton.disabled = false;
        }
    }
});

// Automatically highlight the navigation link while scrolling.

const navLinks = document.querySelectorAll('.navbar a');

const sections = [
    document.getElementById('dashboard'),
    document.getElementById('registration'),
    document.getElementById('records')
];

function updateActiveLink() {
    let current = 'dashboard';

    const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 12;

    if (atBottom) {
        current = 'records';
    } else {
        const marker = window.scrollY + 150;

        sections.forEach(section => {
            if (
                section &&
                marker >= section.getBoundingClientRect().top + window.scrollY
            ) {
                current = section.id;
            }
        });
    }

    navLinks.forEach(link => {
        link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${current}`
        );
    });
}

window.addEventListener('scroll', updateActiveLink, { passive: true });
window.addEventListener('load', updateActiveLink);
window.addEventListener('resize', updateActiveLink);

loadStudents();
