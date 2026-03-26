# Educational Institution Data Collection

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Multi-section form for collecting educational institution data
- Sections: Basic Details, Contact Info, Academic Details, Registration Details, AICTE Registration Code, University Affiliation Details, Intake Details
- Backend storage for submitted institution records
- Success confirmation on submission
- Responsive, professional UI

### Modify
- None

### Remove
- None

## Implementation Plan
1. Backend: Store institution form submissions with all fields
2. Frontend: Multi-section form with validation and submission
   - Basic Details: institution name, type, established year, address
   - Contact Info: phone, email, website, principal/director name
   - Academic Details: courses offered, departments, accreditation status
   - Registration Details: registration number, registration date, registered body
   - AICTE Registration Code: AICTE approval number, approval year, approval status
   - University Affiliation Details: affiliated university, affiliation number, affiliation type
   - Intake Details: total intake, approved intake per branch/course
3. List view of submitted institutions (admin view)
