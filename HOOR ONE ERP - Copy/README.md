# HOOR ONE ERP - Enterprise Resource Planning System

![HOOR ONE ERP](https://img.shields.io/badge/HOOR%20ONE-ERP%20System-3B3472?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![PWA](https://img.shields.io/badge/PWA-Ready-orange)
![Offline First](https://img.shields.io/badge/Offline-First-purple)

A modern, **offline-first** Enterprise Resource Planning system with a **Windows 11-like interface** and **high-density layout**. Built with vanilla JavaScript, IndexedDB for offline storage, and PocketBase for backend synchronization.

## 🏢 System Overview

HOOR ONE ERP is a complete business management solution featuring:

- **Desktop-like Interface**: Windows-based UI with taskbar and desktop icons
- **Modular Architecture**: Separate modules for different business functions
- **Real-time Operations**: Live data updates and notifications
- **Multi-theme Support**: Light/dark themes with brand customization
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## 📋 Core Modules

### 📦 Inventory Management
- Product catalog and stock management
- Warehouse operations
- Stock alerts and reorder points
- Barcode scanning and tracking

### 💰 Sales Management
- Order processing and invoicing
- Customer management
- Sales analytics and reporting
- Payment processing

### 🛒 Purchase Management
- Supplier management
- Purchase orders and receiving
- Vendor performance tracking
- Cost analysis

### 👥 CRM (Customer Relationship Management)
- Customer profiles and history
- Lead management
- Communication tracking
- Customer service tools

### 💼 Finance Management
- Accounting and bookkeeping
- Financial reporting
- Budget management
- Tax calculations

### 🧑‍💼 Human Resources
- Employee management
- Payroll processing
- Attendance tracking
- Performance management

### 🤖 AI Module
- Intelligent analytics
- Predictive insights
- Automated recommendations
- Smart reporting

### 📊 Dashboard & Analytics
- Real-time business metrics
- Custom dashboards
- Advanced reporting
- Data visualization

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Modern web browser
- 2GB RAM minimum

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hoor-one-erp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Production Build

```bash
npm run build
npm run serve
```

## 🏗️ Architecture

### Modular Structure
```
hoor-one-erp/
├── src/
│   ├── modules/          # Business modules
│   │   ├── inventory/    # Inventory management
│   │   ├── sales/        # Sales operations
│   │   ├── purchase/     # Purchase management
│   │   ├── crm/          # Customer relations
│   │   ├── finance/      # Financial operations
│   │   ├── hr/           # Human resources
│   │   ├── ai/           # AI and analytics
│   │   └── dashboard/    # Main dashboard
│   ├── components/       # Reusable UI components
│   │   ├── desktop/      # Desktop environment
│   │   ├── window/       # Window system
│   │   ├── forms/        # Form components
│   │   └── tables/       # Data tables
│   ├── styles/           # CSS organization
│   └── scripts/          # JavaScript modules
├── public/               # Static assets
├── dist/                 # Built files
└── docs/                 # Documentation
```

### Component Architecture
- **Desktop Environment**: Windows-like desktop with icons and taskbar
- **Window System**: Draggable, resizable windows for each module
- **Module System**: Independent business logic modules
- **Theme System**: Customizable branding and themes

## 🎨 Theming

### Brand Colors
- **Primary**: #3B3472 (Deep Purple)
- **Accent**: #F47A20 (Vibrant Orange)
- **Secondary**: #009BFF (Bright Blue)

### Theme Support
- Light theme (default)
- Dark theme
- High contrast mode
- Custom brand themes

## 📱 Responsive Design

- **Desktop**: Full desktop experience with multiple windows
- **Tablet**: Optimized touch interface
- **Mobile**: Single-window mobile interface

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run lint         # Check code quality
npm run format       # Format code
```

### Module Development

Each module follows a standard structure:
```javascript
// Module structure
export class ModuleName {
    constructor() { }
    async init() { }
    render() { }
    destroy() { }
}
```

### Adding New Modules

1. Create module directory in `src/modules/`
2. Implement module class
3. Add module styles
4. Register in main application
5. Add desktop icon

## 🧪 Testing

- Unit tests for business logic
- Integration tests for modules
- E2E tests for user workflows
- Performance testing

## 📚 Documentation

- [Development Guide](docs/development.md)
- [Module API Reference](docs/api.md)
- [Deployment Guide](docs/deployment.md)
- [User Manual](docs/user-guide.md)

## 🔒 Security

- Role-based access control
- Data encryption
- Audit logging
- Secure authentication

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📄 License

Copyright © 2024 HOOR ONE. All rights reserved.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📞 Support

- Email: support@hoorone.com
- Documentation: [docs.hoorone.com](https://docs.hoorone.com)
- Issues: [GitHub Issues](https://github.com/hoorone/erp/issues)

---

**HOOR ONE ERP** - Empowering businesses with intelligent management solutions.