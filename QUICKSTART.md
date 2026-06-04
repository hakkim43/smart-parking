# 🚗 Vehicle Parking Management System - Quick Start Guide

## ✅ Setup Complete!

Your parking management system has been successfully created with:
- ✓ 100 Parking Spaces (50 cars, 40 bikes, 10 cycles)
- ✓ SQLite Database initialized
- ✓ LangChain + RAG configured
- ✓ Multi-Agent AI system ready
- ✓ Beautiful web interface

## 🚀 Quick Start

### Step 1: Start the Server

Open the terminal in the `backend` directory and run:

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════╗
║   Parking Management System Server Started    ║
║   🚗 100 Total Parking Spaces                  ║
║   • 50 Car spaces                              ║
║   • 40 Bike spaces                             ║
║   • 10 Cycle spaces                            ║
╚════════════════════════════════════════════════╝
Server running on: http://localhost:5000
```

### Step 2: Access the Web Interface

Open your browser and navigate to:
```
http://localhost:5000
```

You'll see a beautiful dashboard with:
- Real-time parking statistics
- Vehicle-specific availability
- Booking system
- AI assistant
- Activity history

## 💡 Key Features

### 1. **Real-Time Dashboard**
- View available spaces for cars, bikes, and cycles
- See current utilization rates
- Monitor recent parking activity

### 2. **Quick Booking**
- Click "Book [Vehicle] Space" for any vehicle type
- Optionally enter vehicle number
- Get instant confirmation with space assignment

### 3. **Space Release**
- Enter your record ID (provided at booking)
- Click "Release Space" to free up parking
- Instant availability update

### 4. **AI Assistant**
Try asking the AI questions like:
- "How many car spaces are available?"
- "What is the bike parking fee?"
- "Where can I park my cycle?"
- "Book a car space for me"

## 🔌 API Endpoints

### Check Availability
```bash
curl http://localhost:5000/api/parking/stats
```

### Book Parking
```bash
curl -X POST http://localhost:5000/api/parking/book \
  -H "Content-Type: application/json" \
  -d '{"vehicleType":"car","vehicleNumber":"MH-01-AB-1234"}'
```

### Release Parking
```bash
curl -X POST http://localhost:5000/api/parking/release \
  -H "Content-Type: application/json" \
  -d '{"recordId":"your-record-uuid"}'
```

### Query AI Assistant
```bash
curl -X POST http://localhost:5000/api/agent/query \
  -H "Content-Type: application/json" \
  -d '{"query":"How many spaces are available?"}'
```

## 🧠 AI System

### How It Works

1. **Intent Detection**: AI understands user intent (booking, checking availability, etc.)
2. **Multi-Agent Routing**: Routes to appropriate agent (Booking Agent, Info Agent, etc.)
3. **RAG Retrieval**: Retrieves relevant information from knowledge base
4. **Response Generation**: Provides intelligent, context-aware answers

### Knowledge Base Includes
- Parking specifications for each vehicle type
- Pricing information
- Facility policies
- Operating hours
- System capabilities

## 📊 Database

### Three Main Tables

1. **parking_spaces** - All 100 parking spots
2. **parking_records** - Booking history and current status
3. **knowledge_base** - Information for RAG system

Database file: `parking.db` (in project root)

## 🐛 Troubleshooting

### Port already in use
If port 5000 is occupied, either:
- Close the other application using it, or
- Change PORT in `.env` file

### Database issues
Reinitialize database:
```bash
rm parking.db
npm run init-db
```

### NPM install issues
```bash
rm -r node_modules package-lock.json
npm install
```

## 📝 Configuration

Create a `.env` file in the backend directory (optional):
```env
PORT=5000
OPENAI_API_KEY=your_key_here
NODE_ENV=development
```

## 🎓 Project Structure

```
parking-system/
├── backend/
│   ├── src/
│   │   ├── server.js          # Main server
│   │   ├── agent.js           # AI agent logic
│   │   └── database/
│   │       ├── init.js        # Database setup
│   │       └── manager.js     # Database operations
│   ├── package.json           # Dependencies
│   └── parking.db             # SQLite database
├── frontend/
│   └── index.html             # Web interface
└── README.md                  # Full documentation
```

## 🚀 Production Deployment

### Docker
```bash
docker build -t parking-system .
docker run -p 5000:5000 parking-system
```

### Heroku
```bash
heroku create parking-app
git push heroku main
```

## 📞 Support

For detailed documentation, see [README.md](./README.md)

---

**Happy Parking! 🚗🏍️🚲**
