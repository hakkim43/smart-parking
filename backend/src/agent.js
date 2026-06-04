const DatabaseManager = require('./database/manager');

class ParkingAgent {
  constructor() {
    this.db = new DatabaseManager();
    this.model = null; // LLM is optional
    this.initPrompts();
  }

  initPrompts() {
    this.systemPrompt = `You are a helpful Parking Management Assistant. You help users:
1. Find available parking spaces
2. Book parking spots
3. Release parking spaces
4. Get parking information and rates
5. Provide parking facility details

You have access to real-time parking data and should provide accurate, helpful responses.
Always be polite and efficient. If you don't have information, ask for clarification.`;
  }

  // Multi-agent routing
  async processUserQuery(userInput) {
    try {
      // Determine intent
      const intent = await this.determineIntent(userInput);
      
      switch (intent) {
        case 'CHECK_AVAILABILITY':
          return await this.handleAvailabilityCheck(userInput);
        case 'BOOK_PARKING':
          return await this.handleBookingRequest(userInput);
        case 'RELEASE_PARKING':
          return await this.handleReleaseRequest(userInput);
        case 'GET_INFO':
          return await this.handleInformationRequest(userInput);
        default:
          return await this.handleGeneralQuery(userInput);
      }
    } catch (error) {
      console.error('Agent error:', error);
      return { error: 'Failed to process request', details: error.message };
    }
  }

  async determineIntent(userInput) {
    const input = userInput.toLowerCase();
    
    if (input.includes('available') || input.includes('free') || input.includes('empty')) {
      return 'CHECK_AVAILABILITY';
    } else if (input.includes('book') || input.includes('park') || input.includes('reserve')) {
      return 'BOOK_PARKING';
    } else if (input.includes('exit') || input.includes('leave') || input.includes('checkout')) {
      return 'RELEASE_PARKING';
    } else if (input.includes('price') || input.includes('rate') || input.includes('cost') || input.includes('fee')) {
      return 'GET_INFO';
    }
    return 'GENERAL';
  }

  async handleAvailabilityCheck(userInput) {
    try {
      // Extract vehicle type if mentioned
      const vehicleType = this.extractVehicleType(userInput);
      
      const stats = await this.db.getParkingStats();
      const available = await this.db.getAvailableParkingSpaces(vehicleType);

      let response = 'Current Parking Availability:\n';
      
      if (vehicleType) {
        const stat = stats.find(s => s.vehicle_type === vehicleType);
        if (stat) {
          response += `${vehicleType.toUpperCase()}:\n`;
          response += `  Available: ${stat.available}/${stat.total_spaces}\n`;
          response += `  Occupied: ${stat.occupied}/${stat.total_spaces}\n`;
          response += `  Utilization: ${((stat.occupied / stat.total_spaces) * 100).toFixed(1)}%\n`;
        }
      } else {
        stats.forEach(stat => {
          response += `${stat.vehicle_type.toUpperCase()}: ${stat.available}/${stat.total_spaces} available (${((stat.occupied / stat.total_spaces) * 100).toFixed(1)}% occupied)\n`;
        });
      }

      return {
        type: 'AVAILABILITY',
        message: response,
        data: { stats, available: available.length }
      };
    } catch (error) {
      return { error: 'Could not check availability', details: error.message };
    }
  }

  async handleBookingRequest(userInput) {
    try {
      const vehicleType = this.extractVehicleType(userInput);
      const vehicleNumber = this.extractVehicleNumber(userInput);

      if (!vehicleType) {
        return {
          type: 'BOOKING',
          error: 'Could not determine vehicle type',
          message: 'Please specify: car, bike, or cycle'
        };
      }

      const result = await this.db.bookParkingSpace(vehicleType, vehicleNumber);
      
      return {
        type: 'BOOKING',
        success: true,
        message: result.message,
        data: result
      };
    } catch (error) {
      return {
        type: 'BOOKING',
        success: false,
        error: error.message
      };
    }
  }

  async handleReleaseRequest(userInput) {
    try {
      const recordId = this.extractRecordId(userInput);

      if (!recordId) {
        return {
          type: 'RELEASE',
          error: 'Record ID not found',
          message: 'Please provide the parking record ID'
        };
      }

      const result = await this.db.releaseParkingSpace(recordId);
      
      return {
        type: 'RELEASE',
        success: true,
        message: result.message
      };
    } catch (error) {
      return {
        type: 'RELEASE',
        success: false,
        error: error.message
      };
    }
  }

  async handleInformationRequest(userInput) {
    try {
      const vehicleType = this.extractVehicleType(userInput);
      const kb = await this.db.getKnowledgeBase(null, vehicleType);

      let response = 'Parking Information:\n';
      kb.forEach(item => {
        response += `• ${item.content}\n`;
      });

      return {
        type: 'INFO',
        message: response,
        data: kb
      };
    } catch (error) {
      return { error: 'Could not retrieve information', details: error.message };
    }
  }

  async handleGeneralQuery(userInput) {
    try {
      // Use LLM for general queries with RAG context if available
      const kb = await this.db.getKnowledgeBase();
      const ragContext = kb.map(item => item.content).join('\n');

      if (this.model) {
        try {
          const contextualInput = `${ragContext}\n\nUser Query: ${userInput}`;
          const response = await this.model.invoke([
            { role: 'system', content: this.systemPrompt },
            { role: 'user', content: contextualInput }
          ]);
          
          return {
            type: 'GENERAL',
            message: response.content || 'I cannot process this request'
          };
        } catch (aiError) {
          console.warn('AI error, falling back to database:', aiError.message);
        }
      }

      // Fallback: provide information from knowledge base
      let response = 'Parking Information:\n';
      kb.slice(0, 5).forEach(item => {
        response += `• ${item.content}\n`;
      });
      
      return {
        type: 'GENERAL',
        message: response
      };
    } catch (error) {
      return {
        type: 'GENERAL',
        message: 'I am a parking assistant. I can help you with: checking available spaces, booking parking, information about rates, and facility details.'
      };
    }
  }

  // Helper methods to extract information from user input
  extractVehicleType(input) {
    const lowerInput = input.toLowerCase();
    if (lowerInput.includes('car')) return 'car';
    if (lowerInput.includes('bike') || lowerInput.includes('motorcycle')) return 'bike';
    if (lowerInput.includes('cycle') || lowerInput.includes('bicycle')) return 'cycle';
    return null;
  }

  extractVehicleNumber(input) {
    const regex = /([A-Z]{2,3}\s?[-\s]?\d{1,2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,3})/gi;
    const match = input.match(regex);
    return match ? match[0] : null;
  }

  extractRecordId(input) {
    const regex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
    const match = input.match(regex);
    return match ? match[0] : null;
  }

  async close() {
    await this.db.close();
  }
}

module.exports = ParkingAgent;
