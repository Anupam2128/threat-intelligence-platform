# Threat Intelligence Platform (TIP) - v1.0

## Overview
This project is a prototype Threat Intelligence Platform focused on evidence-based scoring and explainability.

## Features
- Indicator management
- Evidence-based scoring
- Confidence snapshots
- Timeline visualization
- Analyst dashboard (React)

## Tech Stack
- Backend: FastAPI
- Frontend: React (Vite)
- Database: PostgreSQL

## Project Structure
tip-backend/ → FastAPI server  
tip-frontend/ → React dashboard  

## Current Status
Version 1.0 – Core MVP foundation implemented  
(Enrichment & correlation planned)

## How to Run

### Backend
```bash
cd tip-backend
uvicorn main:app --reload