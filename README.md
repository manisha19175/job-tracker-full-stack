# Job Tracker - Full Stack Application

A full-stack Job Tracker application built with React, Django REST Framework, and SQLite.

The application allows users to manage their job applications, track application status, and search for real-world job listings using the Adzuna Jobs API.

## Overview

This project was built to practice and demonstrate practical full-stack development concepts, especially:

- React frontend development
- Django backend development
- REST API development
- Frontend-to-backend API integration
- User authentication
- CRUD operations
- Database management
- External API integration
- Git and GitHub workflow

## Features

### User Authentication

- User registration
- User login
- Session-based authentication
- Protected job APIs

### Job Application Tracking

Users can:

- Add job applications
- View their saved jobs
- Update job application details
- Delete job applications
- Track job application status
- Store application dates
- Store job URLs

### Job Status Tracking

The application supports job statuses such as:

- Saved
- Applied
- Interview
- Selected
- Rejected

The dashboard also provides a summary of job application statuses.

### External Job Search

The application integrates with the Adzuna Jobs API to search for real job listings.

Users can:

- Search for jobs using keywords
- View job titles
- View companies
- View locations
- View job descriptions
- Open the original job listing
- Save an external job to their personal Job Tracker

## Application Screenshots

### Login Page

![Login Page](screenshots/Login%20Page.png)

### Dashboard - Add Job

![Dashboard - Add Job](screenshots/Dashboard%20%E2%80%93%20Add%20Job.png)

### Dashboard - Status Summary

![Dashboard - Status Summary](screenshots/Dashboard%20%E2%80%93%20Status%20Summary.png)

### My Jobs

![My Jobs](screenshots/My%20Jobs.png)

### External Job Search

![External Job Search](screenshots/External%20Job%20Search.png)

## Technology Stack

### Frontend

- React
- JavaScript
- HTML
- CSS
- Vite

### Backend

- Python
- Django
- Django REST Framework

### Database

- SQLite

### APIs

- Django REST APIs
- Adzuna Jobs API

### Tools

- Git
- GitHub
- Visual Studio Code

## Project Structure

```text
Copilot/
│
├── job-tracker/
│   ├── accounts/
│   ├── jobs/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── job-tracker-frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
└── screenshots/
    ├── Dashboard – Add Job.png
    ├── Dashboard – Status Summary.png
    ├── External Job Search.png
    ├── Login Page.png
    └── My Jobs.png
```

## Future Enhancements

- AI-powered chatbot for job tracking assistance
- Improved dashboard analytics
- Additional job search features

## Author

Developed as a practical full-stack development project using React, Django REST Framework, and SQLite.