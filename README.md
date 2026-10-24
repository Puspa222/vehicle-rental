# Sarathi: A Centralized Vehicle Rental Service System

Sarathi is a centralized, multi-vendor vehicle rental marketplace designed for Nepal's fragmented rental sector. The platform connects customers, rental business owners, and administrators within a unified ecosystem.

It provides React Native mobile applications for customers (to search, filter, and book two-wheelers and four-wheelers) and business owners (to manage listings and bookings). A web-based administrative panel supports platform monitoring, role-based access control, and an AI-assisted business verification service using OCR and document analysis to streamline onboarding.

---

## Key Features

* **Multi-Vendor Marketplace:** Separate mobile dashboards for customers and rental business owners.
* **Unified Vehicle Discovery:** Advanced search, filtering (by location, type, price, availability), and booking for two-wheelers and four-wheelers.
* **AI-Assisted Business Onboarding:** Python-powered pipeline that uses OCR and LangGraph to extract and cross-verify business registration, PAN, and tax records, generating an automated trust score.
* **Admin Control Web Panel:** Web-based interface for administrators to review automated verification reports, approve/reject vendors, and manage platform data.
* **Digital Payments:** Integrated Khalti payment gateway sandbox environment to handle rental transaction workflows.
* **Media Management:** Cloud-based storage for vehicle images and official vendor documents using Cloudinary.

---

## System Architecture

The platform is split into independent microservices and applications:

1. **Go Backend Server:** Handles business logic, session authentication, role-based access control (RBAC), booking workflows, and exposes RESTful APIs.
2. **Python AI Service:** Manages the OCR document extraction pipeline, validation scoring logic, and verification report generation.
3. **React Native Applications:** Native mobile applications built from a single codebase serving both customers and business vendors.
4. **Admin Web Panel:** A frontend web dashboard built for platform administrators to review registrations and manage active listings.
5. **PostgreSQL Database:** Secure, relational data storage tracking user roles, active bookings, vehicles, and transaction logs.

---

## Technology Stack

* **Backend:** Go (Golang)
* **AI / Document Processing:** Python, LangGraph, Optical Character Recognition (OCR)
* **Database:** PostgreSQL
* **Mobile Frontend:** React Native
* **Web Frontend:** Tailwind CSS
* **Media Storage:** Cloudinary
* **DevOps & Testing:** Docker, Git, Postman

---

## Core API Endpoints

The Go backend exposes several endpoints, including:

* `POST /login` - Authenticate users and return access tokens.
* `POST /vehicles` - Create a new vehicle listing (Business Owner role required).
* `GET /vehicles` - Filter and fetch available vehicles using query parameters (`pricing_type`, `limit`, `page`).

---

## Project Context

This project was developed as a Minor Project submission in partial fulfillment of the requirements for the Degree of Software Engineering under Pokhara University.

* **Institution:** Nepal College of Information Technology (NCIT), Balkumari, Lalitpur
* **Department:** Department of Software Engineering
* **Supervisor:** Manil Baidhya
* **Team Members:**
* Puspa Regmi (231724)
* Rajan Raj Acharya (231725)
* Roshan Bhatta (231727)

