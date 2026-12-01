<div align="center">

# 💬 YapZone

### Real-Time Chat Application

A full-stack messaging platform with private chats, group conversations, and real-time communication.

**Python · Django · Django REST Framework · Django Channels · Redis · PostgreSQL · React**

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![Django](https://img.shields.io/badge/Django-5.2-092E20?logo=django)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Redis](https://img.shields.io/badge/Redis-Channel_Layer-DC382D?logo=redis)

[GitHub Repository](https://github.com/aadi-json/yapzone)

</div>

---

## 📌 About YapZone

**YapZone** is a real-time chat application designed to support private one-to-one messaging and group conversations.

The backend combines Django REST Framework for REST APIs with Django Channels and WebSockets for real-time communication. Redis acts as the channel layer, while PostgreSQL handles persistent data storage.

The project focuses on practical backend engineering concepts such as authentication, WebSocket communication, database relationships, message management, file uploads, and role-based access control.

## ✨ Features

### 🔐 Authentication & Authorization
- Token-based authentication for REST API requests.
- Custom middleware for WebSocket authentication.
- Conversation membership validation.
- Protected conversation access.

### 💬 Messaging
- Private one-to-one conversations.
- Group conversations.
- Send and retrieve messages.
- Paginated message history.
- Message search.
- Edit and delete messages.
- Reply to messages.
- Forward messages.
- Pin messages.
- Message reactions.
- Read and delivery receipts.

### ⚡ Real-Time Communication
- WebSocket-based messaging.
- Typing indicators.
- Online presence updates.
- Real-time message events.
- Real-time group membership updates.
- Group name update notifications.
- Attachment upload notifications.

### 📎 Attachments
- File uploads.
- Image uploads.
- Attachment-related message handling.

### 👥 Group Management

YapZone supports three permission levels:

| Role | Permissions |
|---|---|
| Admin | Update group name, manage members and roles, delete group |
| Moderator | Add and remove group members |
| Member | Participate in group conversations |

Implemented group operations:

- Add members.
- Remove members.
- Promote members to moderator.
- Demote moderators.
- Update group name.
- Leave a group.
- Delete a group.
- Prevent an admin from leaving without transferring administrative responsibility.

---

## 🧰 Technology Stack

| Component | Technology |
|---|---|
| Language | Python 3.11 |
| Backend | Django 5.2 |
| REST API | Django REST Framework |
| Real-time communication | Django Channels |
| Communication protocol | WebSockets |
| ASGI Server | Daphne |
| Channel Layer | Redis |
| Database | PostgreSQL |
| Frontend | React |
| API Testing | Postman |
| Version Control | Git & GitHub |

---

## 🏗️ System Architecture

YapZone uses HTTP for standard API operations and WebSockets for real-time communication.

```text
                     React Client
                          |
              +-----------+-----------+
              |                       |
           HTTP API                WebSocket
              |                       |
              v                       v
       Django REST API          Django Channels
              |                       |
              |                  Redis Channel Layer
              |                       |
              +-----------+-----------+
                          |
                     PostgreSQL
```

### Communication Flow

1. The client sends HTTP requests to Django REST Framework.
2. The backend authenticates the user and validates permissions.
3. The client establishes an authenticated WebSocket connection.
4. Django Channels manages real-time communication.
5. Redis distributes real-time events through the channel layer.
6. PostgreSQL stores users, conversations, participants, and messages.

---

## 🔌 API Endpoints

The following are key implemented backend endpoints.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/chat/conversations/` | Retrieve user conversations |
| POST | `/api/chat/conversations/create/` | Create conversation |
| GET | `/api/chat/conversations/<conversation_id>/messages/` | Retrieve paginated messages |
| POST | `/api/chat/messages/send/` | Send a message |
| POST | `/api/chat/groups/<group_id>/members/` | Add group member |
| DELETE | `/api/chat/groups/<group_id>/members/<user_id>/` | Remove group member |
| PATCH | `/api/chat/groups/<group_id>/update-name/` | Update group name |
| DELETE | `/api/chat/groups/<group_id>/` | Delete group |

Additional message operations include search, reactions, forwarding, and pinning.

---

## 🔄 WebSocket Implementation

Conversation WebSocket connections follow this pattern:

```text
/ws/chat/<conversation_id>/
```

Example:

```text
/ws/chat/1/
```

WebSocket connections use custom authentication middleware and conversation membership validation.

### Real-Time Events

| Event | Description |
|---|---|
| Message events | Deliver messages in real time |
| Typing indicators | Notify when a user is typing |
| Presence | Communicate online status |
| Read receipts | Notify message read status |
| `group_name_updated` | Group name changed |
| `group_member_left` | Member left the group |
| `group_member_promoted` | Member promoted |
| `group_member_demoted` | Moderator demoted |
| `group_deleted` | Group deleted |
| `attachment_uploaded` | Attachment uploaded |

---

## 🗂️ Project Structure

Simplified repository structure:

```text
yapzone/
│
├── backend/
│   ├── manage.py
│   ├── Django project configuration
│   └── Chat application
│
├── Frontend/
│   └── React application
│
└── README.md
```

Refer to the repository for the exact current directory and module names.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11
- PostgreSQL
- Redis
- Node.js and npm
- Git

### 1. Clone Repository

```bash
git clone https://github.com/aadi-json/yapzone.git

cd yapzone
```

### 2. Backend Setup

```bash
cd backend

python -m venv .venv
```

Activate virtual environment.

**Windows:**

```powershell
.\.venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

Configure the following settings for your local environment:

- Django secret key.
- PostgreSQL database credentials.
- Allowed hosts.
- Redis connection settings.

Never commit sensitive credentials to GitHub.

### 4. Apply Migrations

```bash
python manage.py migrate
```

### 5. Start Backend Server

Using Daphne:

```bash
daphne -p 8000 <project_name>.asgi:application
```

Replace `<project_name>` with your actual Django project package name.

### 6. Start Frontend

Open another terminal and navigate to the frontend directory.

```bash
npm install

npm run dev
```

---

## 🧪 Testing & Validation

The backend has been tested through API requests and WebSocket connections.

Areas tested include:

- Token authentication.
- Conversation access authorization.
- Message operations.
- Message pagination.
- Group membership management.
- Admin and moderator permissions.
- WebSocket authentication.
- Real-time group events.
- File and image uploads.

**Testing tools:** Postman and authenticated WebSocket clients.

---

## 🔒 Security Considerations

- Token-based authentication.
- WebSocket authentication middleware.
- Conversation membership validation.
- Backend role-based permission checks.
- Secure handling of database credentials.
- Attachment validation and access control.

---

## 🛣️ Future Improvements

- Expand automated unit and integration testing.
- Improve API validation and error handling.
- Enhance the React frontend experience.
- Add production deployment configuration.
- Implement production monitoring and logging.
- Improve attachment storage and access controls.
- Add comprehensive API request and response documentation.

---

## 👨‍💻 Author

**Aditya Gawande**

- GitHub: [@aadi-json](https://github.com/aadi-json)
- Project: [YapZone](https://github.com/aadi-json/yapzone)

---

<div align="center">

**Built with ❤️ using Python, Django, WebSockets, Redis, PostgreSQL, and React.**

</div>
