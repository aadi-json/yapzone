YapZone --- Real-Time Chat Application
<p align="center">
<strong>{=html}A real-time messaging platform built with Django,
Django REST Framework, WebSockets, Redis, PostgreSQL, and
React.`</strong>`{=html}
</p>
<p align="center">
<a href="https://github.com/aadi-json/yapzone">{=html}GitHub
Repository`</a>`{=html}
</p>
Overview
YapZone is a full-stack, real-time chat application designed to
support private conversations and group messaging. The backend combines
Django REST Framework for HTTP APIs with Django Channels and WebSockets
for real-time communication. Redis is used as the channel-layer backend,
while PostgreSQL provides persistent data storage.

The project focuses on practical backend engineering concepts such as
authentication, real-time event delivery, database relationships,
message management, and role-based group permissions.
Tech Stack
  Layer                     Technologies
  Backend                   Python, Django
REST API                  Django REST Framework
Real-time communication   Django Channels, WebSockets, Daphne
Channel layer             Redis
Database                  PostgreSQL
Frontend                  React
API testing               Postman
Version control           Git, GitHub
Architecture
YapZone uses HTTP APIs for operations such as authentication,
conversation management, and message retrieval. WebSocket connections
are used for live chat events.
                   React Client
                       |
             +---------+---------+
             |                   |
          HTTP APIs           WebSocket
             |                   |
             v                   v
      Django REST API      Django Channels
             |                   |
             |              Redis Channel Layer
             |                   |
             +---------+---------+
                       |
                   PostgreSQL
Communication flow
1. The client sends HTTP requests to Django REST Framework endpoints
   for supported API operations.
2. Authenticated users connect to conversation-specific WebSocket
   routes.
3. Django Channels handles WebSocket connections and events.
4. Redis acts as the channel layer for distributing events.
5. PostgreSQL stores application data such as users, conversations,
   participants, and messages.
Implemented Features
1. Authentication
- Token-based authentication for REST API requests.
- WebSocket authentication through custom authentication middleware.
- Conversation access checks to prevent unauthorized users from
  connecting to private chat rooms.
2. Private and Group Conversations
YapZone supports two conversation types:
- Private conversations: Direct conversations between users.
- Group conversations: Conversations with multiple participants
  and group-level management.
3. Messaging
Implemented messaging capabilities include:
- Sending and retrieving messages.
- Message history with pagination.
- Message search.
- Editing and deleting messages.
- Replying to messages.
- Forwarding messages.
- Pinning messages.
- Message reactions.
- Read and delivery receipts.
- Typing indicators.
- Online presence updates.
- File and image attachments.
4. Real-Time Communication
Django Channels and WebSockets support real-time communication.

Implemented real-time capabilities include:
- Live message/event delivery.
- Typing indicators.
- Presence updates.
- Message-related events.
- Group membership and role-change events.
- Group name updates and group deletion events.
- Attachment upload notifications.
5. Group Management and Roles
Group conversations support three permission levels:
  Role                                Supported permissions
  Admin                               Manage group settings, update the
group name, manage members and
roles, and delete the group

  Moderator                           Add and remove members
Member                              Participate in the group
conversation
Implemented group-management operations include:
- Adding members.
- Removing members.
- Promoting members to moderator.
- Demoting moderators.
- Updating the group name.
- Leaving a group.
- Deleting a group.
- Preventing an admin from leaving without first transferring
  administrative responsibility.
API Overview
The following routes are part of the implemented backend API. Exact
request fields and response schemas should be checked in the current
source code.
  Method                  Endpoint                                                Purpose
  GET                     /api/chat/conversations/                              Retrieve the user's
conversations

  POST                    /api/chat/conversations/create/                       Create a conversation

  GET                     /api/chat/conversations/<conversation_id>/messages/   Retrieve paginated
conversation messages

  POST                    /api/chat/messages/send/                              Send a message

  POST                    /api/chat/groups/<group_id>/members/                  Add a group member

  DELETE                  /api/chat/groups/<group_id>/members/<user_id>/        Remove a group member

  PATCH                   /api/chat/groups/<group_id>/update-name/              Update a group name
DELETE                  /api/chat/groups/<group_id>/                          Delete a group
Additional message endpoints support operations such as search,
reactions, forwarding, and pinning. Refer to the backend URL
configuration for the exact route patterns.
WebSocket Overview
Conversation WebSocket connections use the following route pattern:
/ws/chat/<conversation_id>/
For example:
/ws/chat/1/
The backend uses authenticated WebSocket connections and conversation
membership checks.
Real-time events
Implemented event categories include:

  Event / capability           Description
  Message events               Deliver chat updates in real time
Typing indicators            Notify participants when someone is typing
Presence                     Communicate online/presence changes
Read and delivery receipts   Communicate message receipt status
group_name_updated         Notify clients when a group name changes
group_member_left          Notify clients when a member leaves
group_member_promoted      Notify clients when a member is promoted
group_member_demoted       Notify clients when a moderator is demoted
group_deleted              Notify clients when a group is deleted
attachment_uploaded        Notify clients about an uploaded attachment

Event payloads and exact message schemas may evolve as development
continues.
Project Structure
A simplified view of the repository:
yapzone/
├── backend/
│   ├── manage.py
│   ├── <Django project configuration>
│   └── <chat application>
├── <frontend application>
└── README.md
The exact folder and module names may differ as the repository evolves.
Check the current repository for the complete structure.
Run Locally
Prerequisites
Install or configure:
- Python 3.11
- PostgreSQL
- Redis-compatible channel-layer service
- Node.js and npm (for the React frontend)
- Git
1. Clone the repository
git clone https://github.com/aadi-json/yapzone.git
cd yapzone
2. Set up the backend environment
From the repository root:
cd backend
python -m venv .venv
Activate the environment.

Windows PowerShell:
.\.venv\Scripts\Activate.ps1
macOS / Linux:
source .venv/bin/activate
Install the backend dependencies:
pip install -r requirements.txt
If the repository does not contain a requirements.txt yet, install the
dependencies listed by the backend project and create one before
following this step.
3. Configure environment variables
Configure the database connection, Django secret key, allowed hosts, and
Redis/channel-layer settings for your local environment.

Do not commit passwords, secret keys, tokens, or other credentials to
GitHub.
4. Apply database migrations
python manage.py migrate
5. Start the Django application
Run the ASGI application using the server configured by the project. For
example, if Daphne is installed:
daphne -p 8000 <project_name>.asgi:application
Replace <project_name> with the actual Django project package name.
6. Start the frontend
Open a separate terminal, navigate to the frontend directory, install
dependencies, and start the React development server:
npm install
npm run dev
Use the frontend's actual package scripts if they differ.
Testing
The backend has been exercised during development using API requests and
WebSocket connections, including checks for:
- Authenticated conversation access.
- Message operations.
- Group membership and role permissions.
- WebSocket connection authorization.
- Real-time group and messaging events.
- Attachment uploads.
Use Postman for REST API testing and an authenticated WebSocket client
for WebSocket testing. Add automated test commands here as a test suite
is added to the repository.
Security Notes
- Keep Django secret keys and database credentials outside source
  control.
- Use authenticated API and WebSocket connections.
- Validate conversation membership before granting access to
  conversation data.
- Enforce group-role permissions on the backend, not only in the
  frontend.
- Configure ALLOWED_HOSTS, CORS, and deployment security settings
  for the target environment.
Current Implementation Status
The backend currently includes token authentication, REST APIs, private
and group conversations, message operations, real-time communication
using Django Channels and Redis, attachments, and group-role management.

The React frontend and deployment status should be described according
to what is currently present in the repository. No production deployment
or public demo is claimed here.
Future Improvements
Potential next steps include:
- Expand automated unit, integration, and WebSocket tests.
- Add stronger validation and error handling.
- Improve frontend chat experience and responsive design.
- Add deployment configuration and production monitoring.
- Improve attachment validation, storage, and access controls.
- Add documentation for complete request and response examples.
Author
Aditya Gawande
- GitHub: aadi-json
- Project: YapZone
<p align="center">
Built with Python, Django, WebSockets, Redis, PostgreSQL, and React.
</p>
