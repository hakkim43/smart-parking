#!/bin/bash

# Parking Management System Setup Script

echo "🚗 Parking Management System - Setup"
echo "===================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

echo "✅ Node.js detected: $(node --version)"
echo "✅ npm detected: $(npm --version)"
echo ""

# Navigate to backend
cd backend

echo "📦 Installing dependencies..."
npm install

echo ""
echo "🗄️  Initializing database..."
npm run init-db

echo ""
echo "✅ Setup Complete!"
echo ""
echo "🚀 To start the server, run:"
echo "   cd backend && npm start"
echo ""
echo "📱 Then open: http://localhost:5000"
echo ""
