# Vehicle Parking Management System

A comprehensive web-based parking management system built with **LangChain**, **RAG (Retrieval-Augmented Generation)**, and **Multi-Agent AI**. Manages 100 parking spaces (50 cars, 40 bikes, 10 cycles) with real-time availability tracking and intelligent AI assistance.

## 🎯 Features

### Core Functionality
- **100 Total Parking Spaces**
  - 50 Car parking spaces
  - 40 Bike parking spaces
  - 10 Cycle parking spaces

- **Real-Time Management**
  - Live availability tracking
  - Instant booking and release
  - Utilization rate monitoring
  - Recent activity history

### AI-Powered Features
- **LangChain Integration**
  - Multi-agent routing system
  - Natural language query processing
  - Intent detection

- **RAG (Retrieval-Augmented Generation)**
  - Knowledge base with parking information
  - Context-aware responses
  - Pricing and policy information

- **Multi-Agent System**
  - Availability Checker Agent
  - Booking Agent
  - Release Agent
  - Information Provider Agent
  - General Query Handler

## 📋 Project Structure

```
parking-system/
├── backend/
│   ├── src/
│   │   ├── server.js              # Express server and API routes
│   │   ├── agent.js               # LangChain multi-agent system
│   │   ├── database/
│   │   │   ├── init.js            # Database initialization
│   │   │   └── manager.js         # Database operations
│   └── package.json               # Backend dependencies
├── frontend/
│   └── index.html                 # Complete UI with real-time updates
├── parking.db                     # SQLite database (created on first run)
└── README.md                      # This file
```

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **OpenAI API Key** (for LangChain/AI features - optional for basic functionality)

### Step 1: Navigate to Backend

```bash
cd parking-system/backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Initialize Database

```bash
npm run init-db
```

This will:
- Create SQLite database with all required tables
- Initialize 100 parking spaces (50 cars, 40 bikes, 10 cycles)
- Populate knowledge base for RAG system

### Step 4: Configure Environment (Optional)

Create `.env` file in `backend/` directory:

```env
PORT=5000
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
```

### Step 5: Start the Server

```bash
npm start
```

Or with auto-reload (requires nodemon):

```bash
npm run dev
```

Server will start at `http://localhost:5000`

## 📡 API Endpoints

### Parking Management

#### Get Parking Statistics
```http
GET /api/parking/stats
```

Response:
```json
{
  "summary": {
    "total": 100,
    "available": 95,
    "occupied": 5,
    "utilizationRate": "5.0"
  },
  "byType": [
    {
      "vehicle_type": "car",
      "total_spaces": 50,
      "available": 48,
      "occupied": 2
    }
  ]
}
```

#### Get Available Spaces for Vehicle Type
```http
GET /api/parking/available/:vehicleType
```

Parameters: `car`, `bike`, or `cycle`

#### Book Parking Space
```http
POST /api/parking/book
Content-Type: application/json

{
  "vehicleType": "car",
  "vehicleNumber": "MH-01-AB-1234"
}
```

Response:
```json
{
  "success": true,
  "booking": {
    "recordId": "uuid",
    "spaceId": "uuid",
    "spaceNumber": 5,
    "vehicleType": "car",
    "message": "Car parked successfully at space 5"
  }
}
```

#### Release Parking Space
```http
POST /api/parking/release
Content-Type: application/json

{
  "recordId": "uuid"
}
```

#### Get Parking History
```http
GET /api/parking/history
```

### AI Assistant (LangChain + RAG)

#### Send Query to AI Agent
```http
POST /api/agent/query
Content-Type: application/json

{
  "query": "How many car spaces are available?"
}
```

#### Get Knowledge Base
```http
GET /api/knowledge?category=pricing&vehicleType=car
```

## 💻 Frontend Features

### Dashboard
- Real-time statistics for all vehicle types
- Visual progress bars for occupancy
- Quick action buttons

### Booking System
- Select vehicle type (Car, Bike, Cycle)
- Optional vehicle number entry
- Instant confirmation with space number

### Release System
- Release parking by record ID
- Immediate space availability update

### AI Assistant
- Natural language queries
- Multi-agent routing
- Real-time knowledge base retrieval

### Activity Monitor
- Recent parking records
- Status badges
- Timestamp tracking

## 🧠 AI System Architecture

### Multi-Agent System
1. **Intent Recognition Agent**
   - Analyzes user queries
   - Routes to appropriate handler

2. **Availability Agent**
   - Checks current parking availability
   - Provides statistics

3. **Booking Agent**
   - Processes booking requests
   - Confirms reservations

4. **Release Agent**
   - Handles parking space release
   - Updates availability

5. **Information Agent**
   - Provides pricing and policies
   - Uses RAG knowledge base

6. **General Query Handler**
   - LLM-based responses
   - RAG-augmented context

### RAG Knowledge Base
- Parking specifications for each vehicle type
- Pricing information
- Facility policies
- Operating hours
- System information

## 📊 Database Schema

### parking_spaces
```sql
- id (TEXT, PRIMARY KEY)
- space_number (INTEGER, UNIQUE)
- vehicle_type (TEXT: 'car'|'bike'|'cycle')
- is_available (BOOLEAN)
- created_at (DATETIME)
```

### parking_records
```sql
- id (TEXT, PRIMARY KEY)
- space_id (TEXT, FOREIGN KEY)
- vehicle_type (TEXT)
- entry_time (DATETIME)
- exit_time (DATETIME, nullable)
- vehicle_number (TEXT, nullable)
- status (TEXT: 'parked'|'exited')
- created_at (DATETIME)
```

### knowledge_base
```sql
- id (TEXT, PRIMARY KEY)
- content (TEXT)
- vehicle_type (TEXT, nullable)
- category (TEXT)
- created_at (DATETIME)
```

## 🎮 Usage Examples

### Via Web Interface
1. Open `http://localhost:5000` in browser
2. View real-time parking statistics
3. Click "Book [Vehicle] Space" to reserve parking
4. Enter vehicle number (optional)
5. Use AI Assistant for queries: "How many bikes can park here?"
6. Release space by entering record ID

### Via API (cURL)

**Check availability:**
```bash
curl http://localhost:5000/api/parking/stats
```

**Book a car space:**
```bash
curl -X POST http://localhost:5000/api/parking/book \
  -H "Content-Type: application/json" \
  -d '{"vehicleType":"car"}'
```

**Ask AI Assistant:**
```bash
curl -X POST http://localhost:5000/api/agent/query \
  -H "Content-Type: application/json" \
  -d '{"query":"What is the bike parking fee?"}'
```

## 🔧 Configuration

### Port Configuration
Change `PORT` in `.env` file (default: 5000)

### Database
- SQLite database automatically created at `parking.db`
- Location: `parking-system/parking.db`

### AI Model
- Default: `gpt-3.5-turbo`
- Configurable in `backend/src/agent.js`

## 🐛 Troubleshooting

### Database Issues
```bash
# Reinitialize database
rm parking.db
npm run init-db
```

### Port Already in Use
```bash
# Change port in .env
PORT=3000
npm start
```

### AI Features Not Working
- Verify OpenAI API key in `.env`
- Check internet connection
- Ensure LangChain dependencies installed

## 📦 Dependencies

### Backend
- **express** - Web framework
- **sqlite3** - Database
- **langchain** - AI orchestration
- **@langchain/openai** - OpenAI integration
- **cors** - Cross-origin requests
- **dotenv** - Environment variables
- **uuid** - Unique identifiers

## 🚀 Deployment

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend /app/backend
COPY frontend /app/frontend
WORKDIR /app/backend
RUN npm install
EXPOSE 5000
CMD ["npm", "start"]
```

### Heroku
```bash
heroku create parking-system
git push heroku main
heroku config:set OPENAI_API_KEY=your_key
```

## 📝 Notes

- All times are in UTC
- Vehicle numbers are optional for booking
- Maximum 24-hour parking duration enforced
- Real-time updates every 30 seconds
- Database persists across server restarts

## 🎓 Learning Resources

- [LangChain Documentation](https://python.langchain.com/)
- [OpenAI API](https://platform.openai.com/docs)
- [Express.js Guide](https://expressjs.com/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

## 📄 License

ISC

## 👥 Author

Developed with ❤️ for efficient parking management

---

**Happy Parking! 🚗🏍️🚲**
