# SitePulse Manager

SitePulse Manager is a React/Supabase dashboard for managing client websites, maintenance tasks, performance scores, SEO issues, and security flags.

Live Demo: https://sitepulse-manager.vercel.app/

## Overview

SitePulse Manager was built as a portfolio project to model the kind of internal dashboard an agency or web operations team could use to manage multiple client websites. Users can sign up, log in, manage their own website records, track maintenance tasks, filter sites by status, and export website data to CSV.

## Features

- Email/password authentication with Supabase Auth
- User-specific website records
- Protected dashboard for logged-in users
- Searchable website dashboard
- Status-based filtering
- Add, edit, and delete site records
- Selected site detail view
- Maintenance task checklist
- Task completion tracking
- Supabase database persistence
- CSV export for filtered website records
- Responsive layout
- Custom favicon and browser title

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- Supabase Database
- Supabase Auth
- Vercel

## Core Functionality

Users can create and manage website records with details such as:

- Website name
- URL
- Industry
- Platform
- Hosting provider
- Current status
- Performance score
- Open task count
- Maintenance notes
- Task checklist

Each authenticated user only sees their own website data.

## Future Improvements

- Team/agency accounts
- Role-based permissions
- Real uptime monitoring integrations
- Core Web Vitals API integration
- CSV import
- Advanced reporting dashboard
- Notification alerts for critical issues



