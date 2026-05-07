// === Main Application ===

// Global state
let currentTab = 'dashboard';
let charts = {};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    setupTabNavigation();
    setupFabMenu();
    loadDashboard();
    updateSubjectFilters();
    updateStudentSelectors();
});

// === Tab Navigation ===
function setupTabNavigation() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            switchTab(tabId);
        });
    });
}

function switchTab(tabId) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    
    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === tabId);
    });
    
    currentTab = tabId;
    
    // Load tab data
    switch (tabId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'assignments':
            loadAssignments();
            break;
        case 'submissions':
            loadSubmissions();
            break;
        case 'grades':
            loadGrades();
            break;
        case 'reports':
            loadReports();
            break;
    }
}

// === FAB Menu ===
function toggleFabMenu() {
    const menu = document.getElementById('fabMenu');
    menu.classList.toggle('active');
}

function setupFabMenu() {
    // Close FAB menu when clicking outside
    document.addEventListener('click', (e) => {
        const fab = document.querySelector('.fab');
        const menu = document.getElementById('fabMenu');
        if (!fab.contains(e.target) && !menu.contains(e.target)) {
            menu.classList.remove('active');
        }
    });
}

// === Dashboard ===
function loadDashboard() {
    const stats = getStatistics();
    
    // Update stat cards
    document.getElementById('totalAssignments').textContent = stats.totalAssignments;
    document.getElementById('submittedCount').textContent = stats.submitted;
    document.getElementById('pendingCount').textContent = stats.pending;
    document.getElementById('overdueCount').textContent = stats.overdue;
    document.getElementById('avgGrade').textContent = stats.avgGrade || '-';
    document.getElementById('totalStudents').textContent = stats.totalStudents;
    
    // Load upcoming deadlines
    loadUpcomingDeadlines();
    
    // Load recent submissions
    loadRecentSubmissions();
}

function loadUpcomingDeadlines() {
    const assignments = getAssignments();
    const now = new Date();
    
    const upcoming = assignments
        .filter(a => new Date(a.dueDate) > now)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);
    
    const container = document.getElementById('upcomingDeadlines');
    
    if (upcoming.length === 0) {
        container.innerHTML = renderEmptyState('📅', '沒有即將截止的作業');
        return;
    }
    
    container.innerHTML = upcoming.map(a => {
        const status = getDeadlineStatus(a.dueDate);
        return `
            <div class="deadline-item ${status}">
                <span class="deadline-time">${getRelativeTime(a.dueDate)}</span>
                <span class="deadline-title">${escapeHtml(a.title)}</span>
                <span class="deadline-subject">${escapeHtml(a.subject)}</span>
            </div>
        `;
    }).join('');
}

function loadRecentSubmissions() {
    const submissions = getSubmissions();
    const students = getStudents();
    const assignments = getAssignments();
    
    const recent = submissions
        .sort((a, b) => new Date(b.submittedAt || b.createdAt) - new Date(a.submittedAt || a.createdAt))
        .slice(0, 5);
    
    const container = document.getElementById('recentSubmissions');
    
    if (recent.length === 0) {
        container.innerHTML = renderEmptyState('📋', '還沒有繳交記錄');
        return;
    }
    
    container.innerHTML = recent.map(s => {
        const student = students.find(st => st.id === s.studentId);
        const assignment = assignments.find(a => a.id === s.assignmentId);
        const isLate = assignment && new Date(s.submittedAt || s.createdAt) > new Date(assignment.dueDate);
        
        return `
            <div class="submission-item">
                <span class="status-badge ${isLate ? 'late' : 'submitted'}">${isLate ? '遲交' : '已繳'}</span>
                <span class="deadline-title">${escapeHtml(student?.name || '未知')}</span>
                <span class="deadline-subject">${escapeHtml(assignment?.title || '未知作業')}</span>
                <span class="deadline-time">${formatDate(s.submittedAt || s.createdAt)}</span>
            </div>
        `;
    }).join('');
}

// === Assignments ===
function loadAssignments() {
    const assignments = getAssignments();
    const students = getStudents();
    const submissions = getSubmissions();
    
    // Sort by due date (newest first)
    const sorted = [...assignments].sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
    
    const container = document.getElementById('assignmentsList');
    
    if (sorted.length === 0) {
        container.innerHTML = renderEmptyState('📝', '還沒有作業，點擊右上角新增作業');
        return;
    }
    
    container.innerHTML = sorted.map(a => {
        const dueDate = new Date(a.dueDate);
        const now = new Date();
        const isOverdue = dueDate < now;
        const isSubmitted = submissions.some(s => s.assignmentId === a.id);
        
        return `
            <div class="list-item">
                <div class="list-item-content">
                    <div class="list-item-title">${escapeHtml(a.title)}</div>
                    <div class="list-item-meta">
                        ${escapeHtml(a.subject)} • ${formatDate(a.dueDate)} • 
                        指定 ${(a.assignedStudents || students.map(s => s.id)).length} 位學生
                    </div>
                </div>
                <span class="status-badge ${isOverdue ? 'overdue' : isSubmitted ? 'submitted' : 'pending'}">
                    ${isOverdue ? '已截止' : '進行中'}
                </span>
                <div class="list-item-actions">
                    <button class="btn btn-secondary btn-small" onclick="editAssignment('${a.id}')">編輯</button>
                    <button class="btn btn-danger btn-small" onclick="confirmDeleteAssignment('${a.id}')">刪除</button>
                </div>
            </div>
        `;
    }).join('');
}

function filterAssignments() {
    loadAssignments(); // For now, just reload - could implement filtering
}

function updateSubjectFilters() {
    const subjects = getUniqueSubjects();
    const filterSelect = document.getElementById('filterSubject');
    const modalSelect = document.getElementById('assignmentSubject');
    
    // Update filter dropdown
    const currentFilter = filterSelect.value;
    filterSelect.innerHTML = '<option value="">所有科目</option>' + 
        subjects.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    filterSelect.value = currentFilter;
    
    // Update modal dropdown (only add new subjects)
    subjects.forEach(s => {
        if (!modalSelect.querySelector(`option[value="${escapeHtml(s)}"]`)) {
            const option = document.createElement('option');
            option.value = s;
            option.textContent = s;
            modalSelect.appendChild(option);
        }
    });
}

// === Assignment Modal ===
function openAssignmentModal(assignmentId = null) {
    const modal = document.getElementById('assignmentModal');
    const title = document.getElementById('assignmentModalTitle');
    const form = document.getElementById('assignmentForm');
    
    // Reset form
    form.reset();
    document.getElementById('assignmentId').value = '';
    
    // Load students into selector
    loadStudentSelector();
    
    if (assignmentId) {
        title.textContent = '編輯作業';
        const assignment = getAssignmentById(assignmentId);
        if (assignment) {
            document.getElementById('assignmentId').value = assignment.id;
            document.getElementById('assignmentTitle').value = assignment.title;
            document.getElementById('assignmentSubject').value = assignment.subject;
            document.getElementById('assignmentDescription').value = assignment.description || '';
            document.getElementById('assignmentDueDate').value = formatDateInput(assignment.dueDate);
            
            // Select assigned students
            const checkboxes = document.querySelectorAll('#studentSelector input');
            checkboxes.forEach(cb => {
                cb.checked = (assignment.assignedStudents || []).includes(cb.value);
            });
        }
    } else {
        title.textContent = '新增作業';
    }
    
    modal.classList.add('active');
}

function closeAssignmentModal() {
    document.getElementById('assignmentModal').classList.remove('active');
}

function loadStudentSelector() {
    const students = getStudents();
    const container = document.getElementById('studentSelector');
    
    container.innerHTML = students.map(s => `
        <label class="checkbox-item">
            <input type="checkbox" value="${s.id}" checked>
            <span>${escapeHtml(s.name)} (${escapeHtml(s.number)})</span>
        </label>
    `).join('');
}

function saveAssignment(event) {
    event.preventDefault();
    
    const id = document.getElementById('assignmentId').value;
    const assignedStudents = Array.from(document.querySelectorAll('#studentSelector input:checked'))
        .map(cb => cb.value);
    
    const assignment = {
        title: document.getElementById('assignmentTitle').value,
        subject: document.getElementById('assignmentSubject').value,
        description: document.getElementById('assignmentDescription').value,
        dueDate: document.getElementById('assignmentDueDate').value,
        assignedStudents: assignedStudents.length > 0 ? assignedStudents : getStudents().map(s => s.id)
    };
    
    if (id) {
        assignment.id = id;
    }
    
    saveAssignment(assignment);
    updateSubjectFilters();
    closeAssignmentModal();
    showToast(id ? '作業已更新' : '作業已新增');
    loadAssignments();
    loadDashboard();
}

function editAssignment(id) {
    openAssignmentModal(id);
}

function confirmDeleteAssignment(id) {
    if (confirm('確定要刪除這個作業嗎？相關的繳交記錄和成績也會一併刪除。')) {
        deleteAssignment(id);
        showToast('作業已刪除');
        loadAssignments();
        loadDashboard();
    }
}

// === Submissions ===
function loadSubmissions() {
    updateSubmissionSelectors();
    const assignmentId = document.getElementById('submissionAssignmentFilter').value;
    renderSubmissionsList(assignmentId);
}

function updateSubmissionSelectors() {
    const assignments = getAssignments();
    const filterSelect = document.getElementById('submissionAssignmentFilter');
    const modalSelect = document.getElementById('submissionAssignment');
    
    const options = assignments.map(a => 
        `<option value="${a.id}">${escapeHtml(a.title)} (${escapeHtml(a.subject)})</option>`
    ).join('');
    
    filterSelect.innerHTML = '<option value="">所有作業</option>' + options;
    modalSelect.innerHTML = '<option value="">選擇作業</option>' + options;
}

function renderSubmissionsList(assignmentId = '') {
    const students = getStudents();
    const assignments = getAssignments();
    const submissions = getSubmissions();
    
    let filteredStudents = students;
    if (assignmentId) {
        const assignment = assignments.find(a => a.id === assignmentId);
        if (assignment) {
            filteredStudents = students.filter(s => 
                (assignment.assignedStudents || []).includes(s.id)
            );
        }
    }
    
    const container = document.getElementById('submissionsList');
    
    if (filteredStudents.length === 0) {
        container.innerHTML = renderEmptyState('👥', '請先新增學生');
        return;
    }
    
    container.innerHTML = filteredStudents.map(s => {
        const submission = submissions.find(
            sub => sub.studentId === s.id && (!assignmentId || sub.assignmentId === assignmentId)
        );
        const assignment = assignments.find(a => a.id === (assignmentId || submission?.assignmentId));
        const isLate = submission && assignment && new Date(submission.submittedAt) > new Date(assignment.dueDate);
        
        return `
            <div class="list-item">
                <div class="list-item-content">
                    <div class="list-item-title">${escapeHtml(s.name)} (${escapeHtml(s.number)})</div>
                    <div class="list-item-meta">
                        ${assignment ? escapeHtml(assignment.title) : '未選擇作業'}
                    </div>
                </div>
                ${submission ? `
                    <span class="status-badge ${isLate ? 'late' : 'submitted'}">${isLate ? '遲交' : '已繳'}</span>
                    <span class="deadline-time">${formatDate(submission.submittedAt)}</span>
                    <button class="btn btn-danger btn-small" onclick="removeSubmission('${submission.id}')">移除</button>
                ` : `
                    <span class="status-badge pending">未繳</span>
                    <button class="btn btn-secondary btn-small" onclick="quickSubmit('${s.id}')">補登記</button>
                `}
            </div>
        `;
    }).join('');
}

function removeSubmission(id) {
    if (confirm('確定要移除這個繳交記錄嗎？')) {
        deleteSubmission(id);
        showToast('繳交記錄已移除');
        loadSubmissions();
        loadDashboard();
    }
}

function quickSubmit(studentId) {
    const assignmentId = document.getElementById('submissionAssignmentFilter').value;
    if (!assignmentId) {
        showToast('請先選擇作業');
        return;
    }
    
    const submission = {
        studentId: studentId,
        assignmentId: assignmentId,
        submittedAt: new Date().toISOString()
    };
    
    saveSubmission(submission);
    showToast('繳交已登記');
    loadSubmissions();
    loadDashboard();
}

function markAllSubmitted() {
    const assignmentId = document.getElementById('submissionAssignmentFilter').value;
    if (!assignmentId) {
        showToast('請先選擇作業');
        return;
    }
    
    const assignment = getAssignmentById(assignmentId);
    if (!assignment) return;
    
    const students = getStudents().filter(s => 
        (assignment.assignedStudents || []).includes(s.id)
    );
    
    students.forEach(s => {
        const existing = getSubmissionByStudentAndAssignment(s.id, assignmentId);
        if (!existing) {
            saveSubmission({
                studentId: s.id,
                assignmentId: assignmentId,
                submittedAt: new Date().toISOString()
            });
        }
    });
    
    showToast(`已標記 ${students.length} 位學生為已繳交`);
    loadSubmissions();
    loadDashboard();
}

// === Submission Modal ===
function openSubmissionModal() {
    const modal = document.getElementById('submissionModal');
    const form = document.getElementById('submissionForm');
    
    form.reset();
    updateSubmissionSelectors();
    
    // Update student selector
    const students = getStudents();
    const studentSelect = document.getElementById('submissionStudent');
    studentSelect.innerHTML = '<option value="">選擇學生</option>' + 
        students.map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.number)})</option>`).join('');
    
    // Set default date to now
    document.getElementById('submissionDate').value = formatDateInput(new Date().toISOString());
    
    modal.classList.add('active');
}

function closeSubmissionModal() {
    document.getElementById('submissionModal').classList.remove('active');
}

function saveSubmissionForm(event) {
    event.preventDefault();
    
    const submission = {
        studentId: document.getElementById('submissionStudent').value,
        assignmentId: document.getElementById('submissionAssignment').value,
        submittedAt: document.getElementById('submissionDate').value,
        note: document.getElementById('submissionNote').value
    };
    
    saveSubmission(submission);
    closeSubmissionModal();
    showToast('繳交已登記');
    loadSubmissions();
    loadDashboard();
}

// === Grades ===
function loadGrades() {
    updateGradeSelectors();
    const assignmentId = document.getElementById('gradeAssignmentFilter').value;
    renderGradesList(assignmentId);
}

function updateGradeSelectors() {
    const assignments = getAssignments();
    const filterSelect = document.getElementById('gradeAssignmentFilter');
    const modalSelect = document.getElementById('gradeAssignment');
    
    const options = assignments.map(a => 
        `<option value="${a.id}">${escapeHtml(a.title)} (${escapeHtml(a.subject)})</option>`
    ).join('');
    
    filterSelect.innerHTML = '<option value="">所有作業</option>' + options;
    modalSelect.innerHTML = '<option value="">選擇作業</option>' + options;
}

function renderGradesList(assignmentId = '') {
    const students = getStudents();
    const assignments = getAssignments();
    const grades = getGrades();
    const submissions = getSubmissions();
    
    let filteredStudents = students;
    if (assignmentId) {
        const assignment = assignments.find(a => a.id === assignmentId);
        if (assignment) {
            filteredStudents = students.filter(s => 
                (assignment.assignedStudents || []).includes(s.id)
            );
        }
    }
    
    const container = document.getElementById('gradesList');
    const summaryContainer = document.getElementById('gradeSummary');
    
    if (filteredStudents.length === 0) {
        container.innerHTML = renderEmptyState('📊', '請先新增作業和學生');
        summaryContainer.innerHTML = '';
        return;
    }
    
    let totalScore = 0;
    let gradeCount = 0;
    
    container.innerHTML = filteredStudents.map(s => {
        const grade = grades.find(
            g => g.studentId === s.id && (!assignmentId || g.assignmentId === assignmentId)
        );
        const submission = submissions.find(
            sub => sub.studentId === s.id && (!assignmentId || sub.assignmentId === assignmentId)
        );
        
        if (grade && grade.score !== undefined && grade.score !== null && grade.score !== '') {
            totalScore += parseFloat(grade.score);
            gradeCount++;
        }
        
        return `
            <div class="list-item">
                <div class="list-item-content">
                    <div class="list-item-title">${escapeHtml(s.name)} (${escapeHtml(s.number)})</div>
                    <div class="list-item-meta">
                        ${submission ? '已繳交' : '未繳交'}
                        ${grade?.level ? ` • 等級: ${grade.level}` : ''}
                    </div>
                </div>
                ${grade?.score !== undefined && grade?.score !== null && grade?.score !== '' ? `
                    <span class="stat-value" style="color: ${getScoreColor(grade.score)}">${grade.score}</span>
                    ${grade.comment ? `<span class="list-item-meta">${escapeHtml(grade.comment)}</span>` : ''}
                ` : `
                    <span class="status-badge pending">未評分</span>
                `}
                <button class="btn btn-secondary btn-small" onclick="editGrade('${s.id}', '${assignmentId}')">評分</button>
            </div>
        `;
    }).join('');
    
    // Update summary
    const avg = gradeCount > 0 ? (totalScore / gradeCount).toFixed(1) : '-';
    summaryContainer.innerHTML = `
        <div class="grade-item">
            <div class="grade-item-value">${gradeCount}</div>
            <div class="grade-item-label">已評分人數</div>
        </div>
        <div class="grade-item">
            <div class="grade-item-value">${avg}</div>
            <div class="grade-item-label">平均分數</div>
        </div>
        <div class="grade-item">
            <div class="grade-item-value">${filteredStudents.length - gradeCount}</div>
            <div class="grade-item-label">未評分人數</div>
        </div>
    `;
}

function editGrade(studentId, assignmentId) {
    if (!assignmentId) {
        showToast('請先選擇作業');
        return;
    }
    openGradeModal(studentId, assignmentId);
}

// === Grade Modal ===
function openGradeModal(studentId = '', assignmentId = '') {
    const modal = document.getElementById('gradeModal');
    const form = document.getElementById('gradeForm');
    
    form.reset();
    updateGradeSelectors();
    
    // Update student selector
    const students = getStudents();
    const studentSelect = document.getElementById('gradeStudent');
    studentSelect.innerHTML = '<option value="">選擇學生</option>' + 
        students.map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.number)})</option>`).join('');
    
    if (studentId) studentSelect.value = studentId;
    if (assignmentId) document.getElementById('gradeAssignment').value = assignmentId;
    
    // Check for existing grade
    if (studentId && assignmentId) {
        const existing = getGradeByStudentAndAssignment(studentId, assignmentId);
        if (existing) {
            document.getElementById('gradeId').value = existing.id;
            document.getElementById('gradeScore').value = existing.score || '';
            document.getElementById('gradeLevel').value = existing.level || '';
            document.getElementById('gradeComment').value = existing.comment || '';
        }
    }
    
    modal.classList.add('active');
}

function closeGradeModal() {
    document.getElementById('gradeModal').classList.remove('active');
}

function saveGrade(event) {
    event.preventDefault();
    
    const grade = {
        studentId: document.getElementById('gradeStudent').value,
        assignmentId: document.getElementById('gradeAssignment').value,
        score: document.getElementById('gradeScore').value,
        level: document.getElementById('gradeLevel').value,
        comment: document.getElementById('gradeComment').value
    };
    
    // Auto-calculate level from score
    if (grade.score && !grade.level) {
        grade.level = calculateLevel(grade.score);
    }
    
    saveGrade(grade);
    closeGradeModal();
    showToast('成績已儲存');
    loadGrades();
    loadDashboard();
}

// === Student Modal ===
function openStudentModal() {
    const modal = document.getElementById('studentModal');
    document.getElementById('studentForm').style.display = 'none';
    loadStudentsList();
    modal.classList.add('active');
}

function closeStudentModal() {
    document.getElementById('studentModal').classList.remove('active');
}

function loadStudentsList() {
    const students = getStudents();
    const container = document.getElementById('studentsList');
    
    if (students.length === 0) {
        container.innerHTML = renderEmptyState('👥', '還沒有學生');
        return;
    }
    
    container.innerHTML = students.map(s => `
        <div class="list-item">
            <div class="list-item-content">
                <div class="list-item-title">${escapeHtml(s.name)}</div>
                <div class="list-item-meta">學號: ${escapeHtml(s.number)}</div>
            </div>
            <button class="btn btn-danger btn-small" onclick="confirmDeleteStudent('${s.id}')">刪除</button>
        </div>
    `).join('');
}

function openAddStudentForm() {
    const form = document.getElementById('studentForm');
    form.style.display = form.style.display === 'none' ? 'flex' : 'none';
    document.getElementById('newStudentName').focus();
}

function addStudent() {
    const name = document.getElementById('newStudentName').value.trim();
    const number = document.getElementById('newStudentNumber').value.trim();
    
    if (!name) {
        showToast('請輸入學生姓名');
        return;
    }
    
    saveStudent({ name, number });
    document.getElementById('newStudentName').value = '';
    document.getElementById('newStudentNumber').value = '';
    loadStudentsList();
    updateStudentSelectors();
    loadDashboard();
    showToast('學生已新增');
}

function confirmDeleteStudent(id) {
    if (confirm('確定要刪除這個學生嗎？')) {
        deleteStudent(id);
        showToast('學生已刪除');
        loadStudentsList();
        updateStudentSelectors();
        loadDashboard();
    }
}

function updateStudentSelectors() {
    const students = getStudents();
    
    // Update all student selectors in forms
    ['submissionStudent', 'gradeStudent'].forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            const currentValue = select.value;
            select.innerHTML = '<option value="">選擇學生</option>' + 
                students.map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.number)})</option>`).join('');
            select.value = currentValue;
        }
    });
}

// === Reports ===
function loadReports() {
    renderSubmissionRateChart();
    renderGradeDistributionChart();
    renderSubjectWorkloadChart();
    renderStudentOverview();
    renderDetailedReport();
}

function renderSubmissionRateChart() {
    const ctx = document.getElementById('submissionRateChart');
    if (!ctx) return;
    
    const stats = getStatistics();
    const total = stats.totalAssignments;
    const submitted = stats.submitted;
    const pending = stats.pending;
    const overdue = stats.overdue;
    
    if (charts.submissionRate) {
        charts.submissionRate.destroy();
    }
    
    charts.submissionRate = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['已繳交', '待繳交', '遲交'],
            datasets: [{
                data: [submitted, pending, overdue],
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    document.getElementById('submissionRateStats').innerHTML = `
        <div class="stat-item">
            <div class="stat-item-value">${total > 0 ? Math.round((submitted / total) * 100) : 0}%</div>
            <div class="stat-item-label">繳交率</div>
        </div>
        <div class="stat-item">
            <div class="stat-item-value">${submitted}/${total}</div>
            <div class="stat-item-label">已繳/總數</div>
        </div>
    `;
}

function renderGradeDistributionChart() {
    const ctx = document.getElementById('gradeDistributionChart');
    if (!ctx) return;
    
    const grades = getGrades();
    const distribution = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    
    grades.forEach(g => {
        if (g.level && distribution.hasOwnProperty(g.level)) {
            distribution[g.level]++;
        } else if (g.score !== undefined && g.score !== null && g.score !== '') {
            const level = calculateLevel(g.score);
            if (level && distribution.hasOwnProperty(level)) {
                distribution[level]++;
            }
        }
    });
    
    if (charts.gradeDistribution) {
        charts.gradeDistribution.destroy();
    }
    
    charts.gradeDistribution = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['A (90-100)', 'B (80-89)', 'C (70-79)', 'D (60-69)', 'E (0-59)'],
            datasets: [{
                label: '人數',
                data: [distribution.A, distribution.B, distribution.C, distribution.D, distribution.E],
                backgroundColor: ['#10b981', '#22c55e', '#f59e0b', '#f97316', '#ef4444']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
    
    const total = Object.values(distribution).reduce((a, b) => a + b, 0);
    document.getElementById('gradeDistributionStats').innerHTML = `
        <div class="stat-item">
            <div class="stat-item-value">${total}</div>
            <div class="stat-item-label">已評分總數</div>
        </div>
    `;
}

function renderSubjectWorkloadChart() {
    const ctx = document.getElementById('subjectWorkloadChart');
    if (!ctx) return;
    
    const assignments = getAssignments();
    const subjects = {};
    
    assignments.forEach(a => {
        const subject = a.subject || '其他';
        subjects[subject] = (subjects[subject] || 0) + 1;
    });
    
    const labels = Object.keys(subjects);
    const data = Object.values(subjects);
    
    if (charts.subjectWorkload) {
        charts.subjectWorkload.destroy();
    }
    
    charts.subjectWorkload = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#4f46e5', '#10b981', '#f59e0b', '#ef4444',
                    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio:false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

function renderStudentOverview() {
    const students = getStudents();
    const stats = getStatistics();
    
    const sortedStudents = students
        .map(s => ({
            ...s,
            avgGrade: stats.studentStats[s.id]?.avgGrade || null,
            submitted: stats.studentStats[s.id]?.submitted || 0,
            total: stats.studentStats[s.id]?.total || 0
        }))
        .sort((a, b) => {
            if (a.avgGrade && b.avgGrade) return parseFloat(b.avgGrade) - parseFloat(a.avgGrade);
            if (a.avgGrade) return -1;
            if (b.avgGrade) return 1;
            return 0;
        });
    
    document.getElementById('studentOverview').innerHTML = sortedStudents.slice(0, 5).map(s => `
        <div class="stat-item">
            <div class="stat-item-value" style="${s.avgGrade ? `color: ${getScoreColor(s.avgGrade)}` : ''}">
                ${s.avgGrade || '-'}
            </div>
            <div class="stat-item-label">${escapeHtml(s.name)}</div>
        </div>
    `).join('');
}

function renderDetailedReport() {
    const assignments = getAssignments();
    const students = getStudents();
    const submissions = getSubmissions();
    const grades = getGrades();
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>作業</th>
                    <th>科目</th>
                    <th>截止日期</th>
                    <th>應繳人數</th>
                    <th>已繳</th>
                    <th>遲交</th>
                    <th>平均分數</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    if (assignments.length === 0) {
        html += `<tr><td colspan="7" style="text-align:center">尚無作業資料</td></tr>`;
    } else {
        assignments.forEach(a => {
            const assignedStudents = a.assignedStudents || students.map(s => s.id);
            const assignmentSubmissions = submissions.filter(s => s.assignmentId === a.id);
            const assignmentGrades = grades.filter(g => g.assignmentId === a.id);
            const lateCount = assignmentSubmissions.filter(s => new Date(s.submittedAt) > new Date(a.dueDate)).length;
            
            let totalScore = 0;
            let gradeCount = 0;
            assignmentGrades.forEach(g => {
                if (g.score !== undefined && g.score !== null && g.score !== '') {
                    totalScore += parseFloat(g.score);
                    gradeCount++;
                }
            });
            
            const avgScore = gradeCount > 0 ? (totalScore / gradeCount).toFixed(1) : '-';
            
            html += `
                <tr>
                    <td>${escapeHtml(a.title)}</td>
                    <td>${escapeHtml(a.subject)}</td>
                    <td>${formatDate(a.dueDate)}</td>
                    <td>${assignedStudents.length}</td>
                    <td>${assignmentSubmissions.length}</td>
                    <td>${lateCount}</td>
                    <td>${avgScore}</td>
                </tr>
            `;
        });
    }
    
    html += '</tbody></table>';
    document.getElementById('detailedReport').innerHTML = html;
}

// === Export/Import ===
function exportData() {
    exportAllData();
    showToast('資料已匯出');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const success = importAllData(e.target.result);
        if (success) {
            showToast('資料已匯入');
            loadDashboard();
            loadAssignments();
        } else {
            showToast('匯入失敗，請檢查檔案格式');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}