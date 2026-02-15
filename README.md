##  Getting Started

### Prerequisites
- Node.js >= 18.0.0
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd event-discovery-platform


## Backend Setup
cd server
cp .env.example .env
# Edit .env with your configuration
npm install
npm run seed  # Seed sample events
npm run dev

### Frontend Setup (new terminal)
cd client
cp .env.example .env
# Edit .env with your backend URL
npm install
npm run dev


