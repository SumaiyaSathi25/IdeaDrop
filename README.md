# IdeaDrop

A community platform for sharing, reviewing and
discovering ideas without requiring user registration.

[Live Website](https://idea-drop-xi.vercel.app/)
| [GitHub Repository](https://github.com/SumaiyaSathi25/IdeaDrop)

## Overview

IdeaDrop is a full-stack community platform designed
to make idea sharing simple and accessible.

Visitors can submit ideas without creating an account.
Submissions are reviewed by an administrator before
they become publicly visible.

The platform combines community participation with
moderation and controlled submission deletion.

## Features

### Community

- Submit ideas without registration
- Optional display name
- Browse approved ideas
- Search ideas by keyword
- Filter ideas by category
- Sort ideas by available ordering options
- Vote on ideas
- Report inappropriate submissions
- Responsive interface

### Submission Management

- One-hour self-service deletion window
- Browser-stored deletion token
- Submission status management
- Frontend and backend input validation

### Admin Dashboard

- Admin authentication
- Review pending submissions
- Approve or reject ideas
- Remove and restore ideas
- Permanently delete ideas
- Review reports
- View platform statistics

## Technology Stack

| Layer            | Technology          |
| ---------------- | ------------------- |
| Frontend         | React               |
| Build Tool       | Vite                |
| Styling          | Tailwind CSS        |
| Icons            | Lucide React        |
| Backend          | Node.js, Express.js |
| Database         | MongoDB Atlas       |
| Database ODM     | Mongoose            |
| Authentication   | JWT, bcryptjs       |
| HTTP Client      | Axios               |
| Frontend Hosting | Vercel              |
| Backend Hosting  | Render              |

## Architecture

```text
Visitor / Admin
      |
      v
React + Vite
      |
      v
Express REST API
      |
      v
Mongoose
      |
      v
MongoDB Atlas
```

The frontend and backend are deployed separately
and communicate through REST API endpoints.

## Project Structure

```text
IdeaDrop/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── package.json
├── server/
│   ├── index.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Local Development

### Requirements

- Node.js
- npm
- MongoDB Atlas or a compatible MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SumaiyaSathi25/IdeaDrop.git
cd IdeaDrop
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

Use your own values for the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD_HASH=your_admin_password_hash
CLIENT_URL=http://localhost:5173
```

Never commit actual environment variables or
credentials to the repository.

### 4. Start the Backend

```bash
npm run dev
```

The backend runs locally on port 5000 by default.

### 5. Install Frontend Dependencies

Open another terminal from the project root.

```bash
cd client
npm install
```

### 6. Configure Frontend Environment Variables

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Idea Submission Workflow

1. A visitor submits an idea.
2. The backend validates the submission.
3. The idea is stored for admin review.
4. The admin approves or rejects the submission.
5. Approved ideas become publicly visible.
6. Visitors can browse, vote and report ideas.

## Submission Ownership

IdeaDrop does not require contributor accounts.

A deletion token is used to verify ownership
of a submitted idea for self-service deletion
within the allowed one-hour period.

The browser stores the token locally.

This mechanism verifies possession of the token,
not the real-world identity of the contributor.

Clearing browser storage may prevent a contributor
from deleting their submission through self-service.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Live application:

https://idea-drop-xi.vercel.app/

Backend health endpoint:

```text
/healthz
```

## Limitations

- Anonymous submissions may require additional moderation.
- Browser-based ownership tokens are not portable
  across devices by default.
- Free hosting services may introduce cold starts
  or resource limitations.
- Community activity depends on admin approval.

## Future Improvements

- Automated testing
- Improved moderation workflow
- Pagination for larger idea collections
- Better error monitoring
- Admin activity history
- Improved accessibility

## Author

Sumaiya Shati

GitHub: https://github.com/SumaiyaSathi25

## Project Status

Deployed and functional.
