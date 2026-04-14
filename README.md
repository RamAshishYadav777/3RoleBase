# 3RoleBase - Role-Based Access Control System

3RoleBase is a full-stack project management and employee tracking system designed with a tiered permission architecture. It provides a secure way to manage enterprise data by restricting access based on three distinct user roles.

## Core Features
- **Role-Based Access Control (RBAC):** A custom middleware implementation that validates user permissions before granting access to specific API endpoints.
- **Secure Authentication:** JWT-based session management combined with OTP (One-Time Password) verification for enhanced login security.
- **Enterprise Management:** Integrated modules for managing employee profiles (positions, departments, salaries) and operational records.
- **Modern Full-Stack Architecture:** Built using Next.js for a responsive frontend and Node.js/Express for a scalable backend.

## Role Hierarchy & Permissions
The system operates on a three-tier permission model:
1.  **Admin:** Full system access. Responsibilities include user management, role assignment, and full CRUD operations on all records and employees.
2.  **Manager:** Mid-level authority. Can view the user directory and manage operational records, but cannot modify user roles or security settings.
3.  **Employee:** Entry-level access. Restricted to viewing and creating their own records within the system.

## Tech Stack
- **Frontend:** Next.js, React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Security:** JWT (JSON Web Tokens), Bcrypt for hashing, and OTP-based verification logic

---
**Author:** Ashish Kumar
