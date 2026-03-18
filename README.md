# 🛡️ Cybercrime Case Reporting and Management System

A secure, full-stack web application designed to allow users to report cybercrimes and provide administrators with a centralized dashboard to manage and track these cases. 

**Author:** Sushant Kshirsagar

---

## 📌 Purpose

With the rise of digital threats, there is a growing need for a streamlined, user-friendly platform where individuals can safely report cyber incidents (such as Phishing, Identity Theft, Ransomware, and Cyberbullying). 

This system provides:
- A secure portal for users to submit structured reports and upload digital evidence.
- A private dashboard for users to track the real-time status of their submitted cases.
- A comprehensive admin panel for authorities to review evidence, manage case statuses, and analyze reporting statistics.

---

## 🚀 Tech Stack

- **Frontend:** React.js, Vite, React Router DOM, CSS3
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Authentication:** JSON Web Tokens (JWT), bcryptjs
- **File Handling:** Multer (for secure evidence uploads)

---

## 🛠️ Installation & Setup

### Prerequisites
Make sure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) (running locally at `mongodb://127.0.0.1:27017`)

### 1. Clone the Repository
```bash
git clone https://github.com/sushantksagar14/Cybercrime-Case-Reporting-and-Management-System.git
cd "Cybercrime-Case-Reporting-and-Management-System"
```

### 2. Start the Backend Server
Open a terminal and navigate to the `server` folder:
```bash
cd server
npm install
npm run dev
```
> **Note:** The server will automatically create a default admin account upon starting.

### 3. Start the Frontend Client
Open a **new/second terminal** and navigate to the `client` folder:
```bash
cd client
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 👤 Default Credentials

- **Admin Account (Auto-generated):**
  - Email: `admin@cybercrime.gov`
  - Password: `Admin@123`
- **User Accounts:** Users must register themselves via the "Create Account" page on the frontend.

---

## ✨ Features

- **Role-Based Access Control:** Distinct views and permissions for standard Users and Admins.
- **Reporting Portal:** Submit detailed reports categorizing the cybercrime type.
- **Evidence Uploads:** Attach up to 5 files (Images/PDFs) securely per report.
- **Case Tracking:** Users can see if their cases are `Pending`, `Investigating`, or `Resolved`.
- **Admin Dashboard:** Admins can view all cases, update statuses, delete invalid reports, and view system statistics.
- **Responsive UI:** Clean, dark-mode focused aesthetic for ease of use.
