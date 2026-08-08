CRM Dashboard

An Advanced Customer Relationship Management (CRM) Dashboard built withNext.js, React, TypeScript, Tailwind CSS, shadcn/ui, and TanStack Query.

Features

Customer Management

Customer list with name, email, phone, company, status, and lastcontact date

Add new customers

View complete customer details in a modal

Edit existing customers

Delete customers with confirmation

Automatic customer list refresh after CRUD operations

Search, Sorting & Pagination

Real-time customer search across name, email, and company

Sortable customer columns

Ascending/descending sorting

Pagination with 10, 25, and 50 rows per page

Previous/Next page controls

Search, filters, sorting, and pagination work together

Advanced Filtering

Filter by customer status

Filter by company

Filter by phone number

Filter by email

Filter by last-contact date range

Multiple filters can be combined

Active filter count

Clear all filters

Predefined filters such as Active Customers and Recent Contacts

Save and reuse custom filter combinations

Drag & Drop

Reorder customer rows using dnd-kit

No native HTML drag-and-drop API

Forms & Validation

Required field validation

Email format validation

Phone format validation

Disabled submit state while saving

Success/error feedback after operations

UI & Accessibility

Responsive Tailwind CSS layout

shadcn/ui components

Desktop, tablet, and mobile-friendly customer views

Keyboard-accessible form controls

Labels for form fields

Light and dark themes

Tech Stack

Next.js

React

TypeScript

Tailwind CSS

shadcn/ui

TanStack Query

dnd-kit

Lucide React

ESLint

Getting Started

Prerequisites

Node.js 18+

npm

Installation

git clone https://github.com/Rahulkumar-RP/CRM-Dashboard.git
cd CRM-Dashboard
npm install

Run the development server

npm run dev

Open http://localhost:3000 in your browser.

Production build

npm run build

Start production server

npm start

Project Structure

CRM-Dashboard/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── customer-table.tsx
│   └── ui/
├── hooks/
│   └── use-customers.ts
├── lib/
├── types/
├── data/
├── public/
├── package.json
└── README.md

Deployment

This project is ready to be deployed as a Next.js application on Vercel.

Build command:

npm run build

The application uses port 3000 for local development.

Repository

GitHub: https://github.com/Rahulkumar-RP/CRM-Dashboard

License

This project was created for an assignment/demo purpose.
