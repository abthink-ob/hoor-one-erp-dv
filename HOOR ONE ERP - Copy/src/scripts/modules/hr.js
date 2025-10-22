/**
 * HOOR ONE ERP - Human Resources Module
 * Handles employee management, payroll, attendance, and performance tracking
 */

window.hrModule = {
    title: 'Human Resources',
    icon: 'fas fa-user-tie',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module data
    data: {
        employees: [],
        departments: [],
        attendance: [],
        payroll: [],
        performance: [],
        hrStats: {
            totalEmployees: 0,
            activeEmployees: 0,
            departments: 0,
            averageSalary: 0
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, employees, attendance, payroll, performance
        selectedEmployee: null,
        filters: {
            department: 'all',
            status: 'all',
            dateRange: 'month'
        }
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing HR Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateHRStats();
    },
    
    // Load module data
    loadData() {
        this.data.employees = [
            {
                id: 'EMP-001',
                name: 'Ahmed Al-Rashid',
                position: 'Sales Manager',
                department: 'Sales',
                email: 'ahmed@company.com',
                phone: '+968-9123-4567',
                hireDate: new Date('2023-01-15'),
                salary: 2500.00,
                status: 'active',
                manager: 'CEO'
            },
            {
                id: 'EMP-002',
                name: 'Fatima Al-Zahra',
                position: 'HR Specialist',
                department: 'Human Resources',
                email: 'fatima@company.com',
                phone: '+968-9234-5678',
                hireDate: new Date('2023-03-20'),
                salary: 2000.00,
                status: 'active',
                manager: 'HR Manager'
            }
        ];
        
        this.data.departments = [
            { id: 'DEPT-001', name: 'Sales', manager: 'Ahmed Al-Rashid', employees: 5 },
            { id: 'DEPT-002', name: 'Human Resources', manager: 'Fatima Al-Zahra', employees: 3 },
            { id: 'DEPT-003', name: 'IT', manager: 'Mohammed Al-Said', employees: 4 }
        ];
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                this.switchView(e.target.dataset.view);
            }
        });
    },
    
    // Render module content
    render() {
        return `
            <div class="hr-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'employees' ? 'active' : ''}" data-view="employees">
                            <i class="fas fa-users"></i>
                            Employees
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'attendance' ? 'active' : ''}" data-view="attendance">
                            <i class="fas fa-clock"></i>
                            Attendance
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'payroll' ? 'active' : ''}" data-view="payroll">
                            <i class="fas fa-money-bill"></i>
                            Payroll
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'performance' ? 'active' : ''}" data-view="performance">
                            <i class="fas fa-chart-line"></i>
                            Performance
                        </button>
                    </div>
                </div>
                
                <div class="hr-content">
                    ${this.renderCurrentView()}
                </div>
            </div>
        `;
    },
    
    // Render current view
    renderCurrentView() {
        switch (this.state.currentView) {
            case 'dashboard':
                return this.renderDashboard();
            case 'employees':
                return this.renderEmployees();
            case 'attendance':
                return this.renderAttendance();
            case 'payroll':
                return this.renderPayroll();
            case 'performance':
                return this.renderPerformance();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard
    renderDashboard() {
        return `
            <div class="hr-dashboard">
                <div class="dashboard-header">
                    <h2>HR Dashboard</h2>
                    <p>Human resources overview and key metrics</p>
                </div>
                
                <div class="hr-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.hrStats.totalEmployees}</div>
                            <div class="stat-label">Total Employees</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-user-check"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.hrStats.activeEmployees}</div>
                            <div class="stat-label">Active Employees</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-building"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.hrStats.departments}</div>
                            <div class="stat-label">Departments</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.hrStats.averageSalary)}</div>
                            <div class="stat-label">Average Salary</div>
                        </div>
                    </div>
                </div>
                
                <div class="hr-content-grid">
                    <div class="content-section">
                        <h3>Recent Employees</h3>
                        <div class="employees-summary">
                            ${this.data.employees.slice(0, 5).map(employee => `
                                <div class="employee-item">
                                    <div class="employee-avatar">
                                        <i class="fas fa-user"></i>
                                    </div>
                                    <div class="employee-info">
                                        <div class="employee-name">${employee.name}</div>
                                        <div class="employee-position">${employee.position}</div>
                                        <div class="employee-department">${employee.department}</div>
                                    </div>
                                    <div class="employee-status">
                                        <span class="status-badge ${employee.status}">${employee.status}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="content-section">
                        <h3>Departments</h3>
                        <div class="departments-summary">
                            ${this.data.departments.map(department => `
                                <div class="department-item">
                                    <div class="department-name">${department.name}</div>
                                    <div class="department-manager">${department.manager}</div>
                                    <div class="department-employees">${department.employees} employees</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render employees
    renderEmployees() {
        return `
            <div class="employees-view">
                <div class="view-header">
                    <h2>Employee Management</h2>
                </div>
                
                <div class="employees-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Position</th>
                                <th>Department</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Hire Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.data.employees.map(employee => `
                                <tr>
                                    <td>
                                        <div class="employee-info">
                                            <div class="employee-avatar">
                                                <i class="fas fa-user"></i>
                                            </div>
                                            <div class="employee-details">
                                                <div class="employee-name">${employee.name}</div>
                                                <div class="employee-id">${employee.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>${employee.position}</td>
                                    <td>${employee.department}</td>
                                    <td>${employee.email}</td>
                                    <td>${employee.phone}</td>
                                    <td>${Helpers.date.format(employee.hireDate, 'MM/DD/YYYY')}</td>
                                    <td>
                                        <span class="status-badge ${employee.status}">${employee.status}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-sm btn-ghost" onclick="hrModule.viewEmployee('${employee.id}')">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="hrModule.editEmployee('${employee.id}')">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },
    
    // Render attendance
    renderAttendance() {
        return `
            <div class="attendance-view">
                <div class="view-header">
                    <h2>Attendance Management</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-clock"></i>
                    <p>Attendance tracking interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Render payroll
    renderPayroll() {
        return `
            <div class="payroll-view">
                <div class="view-header">
                    <h2>Payroll Management</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-money-bill"></i>
                    <p>Payroll management interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Render performance
    renderPerformance() {
        return `
            <div class="performance-view">
                <div class="view-header">
                    <h2>Performance Management</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-chart-line"></i>
                    <p>Performance tracking interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Switch view
    switchView(view) {
        this.state.currentView = view;
        this.refreshView();
    },
    
    // Refresh current view
    refreshView() {
        const content = this.window.element.querySelector('.hr-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Update HR statistics
    updateHRStats() {
        this.data.hrStats.totalEmployees = this.data.employees.length;
        this.data.hrStats.activeEmployees = this.data.employees.filter(emp => emp.status === 'active').length;
        this.data.hrStats.departments = this.data.departments.length;
        this.data.hrStats.averageSalary = this.data.employees.length > 0 
            ? this.data.employees.reduce((sum, emp) => sum + emp.salary, 0) / this.data.employees.length
            : 0;
    },
    
    // View employee
    viewEmployee(employeeId) {
        HoorERP.showNotification(`View employee ${employeeId}`, 'info');
    },
    
    // Edit employee
    editEmployee(employeeId) {
        HoorERP.showNotification(`Edit employee ${employeeId}`, 'info');
    }
};
