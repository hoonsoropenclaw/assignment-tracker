// === Data Management (localStorage) ===

const DATA_KEYS = {
    ASSIGNMENTS: 'assignmentTracker_assignments',
    SUBMISSIONS: 'assignmentTracker_submissions',
    GRADES: 'assignmentTracker_grades',
    STUDENTS: 'assignmentTracker_students'
};

// Default students
const DEFAULT_STUDENTS = [
    { id: 'stu1', name: '王小明', number: '001' },
    { id: 'stu2', name: '李小華', number: '002' },
    { id: 'stu3', name: '陳大同', number: '003' },
    { id: 'stu4', name: '張小美', number: '004' },
    { id: 'stu5', name: '林小強', number: '005' }
];

// Initialize data
function initializeData() {
    if (!localStorage.getItem(DATA_KEYS.STUDENTS)) {
        localStorage.setItem(DATA_KEYS.STUDENTS, JSON.stringify(DEFAULT_STUDENTS));
    }
    if (!localStorage.getItem(DATA_KEYS.ASSIGNMENTS)) {
        localStorage.setItem(DATA_KEYS.ASSIGNMENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(DATA_KEYS.SUBMISSIONS)) {
        localStorage.setItem(DATA_KEYS.SUBMISSIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(DATA_KEYS.GRADES)) {
        localStorage.setItem(DATA_KEYS.GRADES, JSON.stringify([]));
    }
}

// Get data
function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

// Set data
function setData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// === Assignments ===
function getAssignments() {
    return getData(DATA_KEYS.ASSIGNMENTS);
}

function getAssignmentById(id) {
    const assignments = getAssignments();
    return assignments.find(a => a.id === id);
}

function saveAssignment(assignment) {
    const assignments = getAssignments();
    if (assignment.id) {
        // Update existing
        const index = assignments.findIndex(a => a.id === assignment.id);
        if (index !== -1) {
            assignments[index] = { ...assignments[index], ...assignment };
        }
    } else {
        // Create new
        assignment.id = 'asgn_' + Date.now();
        assignment.createdAt = new Date().toISOString();
        assignments.push(assignment);
    }
    setData(DATA_KEYS.ASSIGNMENTS, assignments);
    return assignment;
}

function deleteAssignment(id) {
    const assignments = getAssignments().filter(a => a.id !== id);
    setData(DATA_KEYS.ASSIGNMENTS, assignments);
    // Also delete related submissions and grades
    const submissions = getSubmissions().filter(s => s.assignmentId !== id);
    setData(DATA_KEYS.SUBMISSIONS, submissions);
    const grades = getGrades().filter(g => g.assignmentId !== id);
    setData(DATA_KEYS.GRADES, grades);
}

// === Submissions ===
function getSubmissions() {
    return getData(DATA_KEYS.SUBMISSIONS);
}

function getSubmissionByStudentAndAssignment(studentId, assignmentId) {
    const submissions = getSubmissions();
    return submissions.find(s => s.studentId === studentId && s.assignmentId === assignmentId);
}

function getSubmissionsByAssignment(assignmentId) {
    return getSubmissions().filter(s => s.assignmentId === assignmentId);
}

function saveSubmission(submission) {
    const submissions = getSubmissions();
    const existingIndex = submissions.findIndex(
        s => s.studentId === submission.studentId && s.assignmentId === submission.assignmentId
    );
    
    if (existingIndex !== -1) {
        submissions[existingIndex] = { ...submissions[existingIndex], ...submission };
    } else {
        submission.id = 'sub_' + Date.now();
        submission.createdAt = new Date().toISOString();
        submissions.push(submission);
    }
    setData(DATA_KEYS.SUBMISSIONS, submissions);
    return submission;
}

function deleteSubmission(id) {
    const submissions = getSubmissions().filter(s => s.id !== id);
    setData(DATA_KEYS.SUBMISSIONS, submissions);
}

// === Grades ===
function getGrades() {
    return getData(DATA_KEYS.GRADES);
}

function getGradeByStudentAndAssignment(studentId, assignmentId) {
    const grades = getGrades();
    return grades.find(g => g.studentId === studentId && g.assignmentId === assignmentId);
}

function getGradesByAssignment(assignmentId) {
    return getGrades().filter(g => g.assignmentId === assignmentId);
}

function saveGrade(grade) {
    const grades = getGrades();
    const existingIndex = grades.findIndex(
        g => g.studentId === grade.studentId && g.assignmentId === grade.assignmentId
    );
    
    if (existingIndex !== -1) {
        grades[existingIndex] = { ...grades[existingIndex], ...grade };
    } else {
        grade.id = 'grd_' + Date.now();
        grade.createdAt = new Date().toISOString();
        grades.push(grade);
    }
    setData(DATA_KEYS.GRADES, grades);
    return grade;
}

function deleteGrade(id) {
    const grades = getGrades().filter(g => g.id !== id);
    setData(DATA_KEYS.GRADES, grades);
}

// === Students ===
function getStudents() {
    return getData(DATA_KEYS.STUDENTS);
}

function getStudentById(id) {
    const students = getStudents();
    return students.find(s => s.id === id);
}

function saveStudent(student) {
    const students = getStudents();
    if (student.id) {
        const index = students.findIndex(s => s.id === student.id);
        if (index !== -1) {
            students[index] = { ...students[index], ...student };
        }
    } else {
        student.id = 'stu_' + Date.now();
        students.push(student);
    }
    setData(DATA_KEYS.STUDENTS, students);
    return student;
}

function deleteStudent(id) {
    const students = getStudents().filter(s => s.id !== id);
    setData(DATA_KEYS.STUDENTS, students);
    // Also delete related submissions and grades
    const submissions = getSubmissions().filter(s => s.studentId !== id);
    setData(DATA_KEYS.SUBMISSIONS, submissions);
    const grades = getGrades().filter(g => g.studentId !== id);
    setData(DATA_KEYS.GRADES, grades);
}

// === Export/Import ===
function exportAllData() {
    const data = {
        assignments: getAssignments(),
        submissions: getSubmissions(),
        grades: getGrades(),
        students: getStudents(),
        exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assignment-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importAllData(jsonData) {
    try {
        const data = JSON.parse(jsonData);
        if (data.assignments) setData(DATA_KEYS.ASSIGNMENTS, data.assignments);
        if (data.submissions) setData(DATA_KEYS.SUBMISSIONS, data.submissions);
        if (data.grades) setData(DATA_KEYS.GRADES, data.grades);
        if (data.students) setData(DATA_KEYS.STUDENTS, data.students);
        return true;
    } catch (e) {
        console.error('Import failed:', e);
        return false;
    }
}

// === Statistics ===
function getStatistics() {
    const assignments = getAssignments();
    const submissions = getSubmissions();
    const grades = getGrades();
    const students = getStudents();
    
    const now = new Date();
    let pending = 0;
    let overdue = 0;
    let submitted = 0;
    
    const studentStats = {};
    students.forEach(s => {
        studentStats[s.id] = { submitted: 0, total: 0, grades: [] };
    });
    
    assignments.forEach(a => {
        const dueDate = new Date(a.dueDate);
        const assignedStudents = a.assignedStudents || students.map(s => s.id);
        
        assignedStudents.forEach(stuId => {
            if (studentStats[stuId]) {
                studentStats[stuId].total++;
            }
        });
        
        const submission = submissions.find(s => s.assignmentId === a.id);
        if (submission) {
            submitted++;
            if (studentStats[submission.studentId]) {
                studentStats[submission.studentId].submitted++;
            }
        } else if (dueDate < now) {
            overdue++;
        } else {
            pending++;
        }
    });
    
    // Calculate average grade
    let totalScore = 0;
    let gradeCount = 0;
    grades.forEach(g => {
        if (g.score !== undefined && g.score !== null && g.score !== '') {
            totalScore += parseFloat(g.score);
            gradeCount++;
            if (studentStats[g.studentId]) {
                studentStats[g.studentId].grades.push(parseFloat(g.score));
            }
        }
    });
    
    const avgGrade = gradeCount > 0 ? (totalScore / gradeCount).toFixed(1) : null;
    
    // Calculate student averages
    Object.keys(studentStats).forEach(stuId => {
        const stats = studentStats[stuId];
        if (stats.grades.length > 0) {
            stats.avgGrade = (stats.grades.reduce((a, b) => a + b, 0) / stats.grades.length).toFixed(1);
        }
    });
    
    return {
        totalAssignments: assignments.length,
        submitted,
        pending,
        overdue,
        avgGrade,
        totalStudents: students.length,
        studentStats
    };
}