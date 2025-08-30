import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Bot, User } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your Smart Energy Assistant. I can help you understand your energy usage, explain dashboard features, and provide optimization tips. What would you like to know?",
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Energy consumption queries
    if (lowerMessage.includes('consumption') || lowerMessage.includes('usage') || lowerMessage.includes('energy used')) {
      if (lowerMessage.includes('yesterday') || lowerMessage.includes('last day')) {
        return "Yesterday, your total energy consumption was 67.2 kWh. The Kitchen used the most energy at 18.4 kWh, followed by your HVAC system at 24.1 kWh. This was 5% higher than your daily average.";
      }
      if (lowerMessage.includes('week') || lowerMessage.includes('weekly')) {
        return "This week, you've consumed 394.8 kWh total. Your daily average is 56.4 kWh. The HVAC system accounts for 35% of your usage, while the Kitchen represents 28% of consumption.";
      }
      if (lowerMessage.includes('month') || lowerMessage.includes('monthly')) {
        return "This month, your total consumption is 1,847 kWh. Compared to last month, you're using 12% more energy, primarily due to increased HVAC usage. Your solar panels have offset 42% of this consumption.";
      }
      return "Your current total consumption is 2,847 kWh. The main consumers are: HVAC System (1,132 kWh), Kitchen (845 kWh), Living Room (520 kWh), and Bedroom (350 kWh). Would you like details about any specific area?";
    }

    // Node-specific queries
    if (lowerMessage.includes('node') || lowerMessage.includes('room') || lowerMessage.includes('kitchen') || lowerMessage.includes('bedroom')) {
      if (lowerMessage.includes('most') || lowerMessage.includes('highest')) {
        return "The HVAC System (Node 4) currently uses the most energy at 1,132 kWh, which is 15% above normal levels. I recommend checking the thermostat settings and ensuring proper insulation.";
      }
      if (lowerMessage.includes('kitchen')) {
        return "Your Kitchen (Node 2) is consuming 845 kWh currently. This includes your refrigerator, dishwasher, and other appliances. The consumption is within normal range, but there was an unusual spike on Jan 12 between 2-4 AM that you might want to investigate.";
      }
      return "You have 4 energy monitoring nodes: Living Room (520 kWh), Kitchen (845 kWh), Bedroom (350 kWh), and HVAC System (1,132 kWh). All nodes are functioning normally except the HVAC system showing slightly elevated usage.";
    }

    // Power factor queries
    if (lowerMessage.includes('power factor')) {
      return "Power factor measures how efficiently you're using electrical power. Your current power factor is 0.95, which is excellent (closer to 1.0 is better). This means 95% of the power you're drawing is being used effectively, with only 5% waste.";
    }

    // Battery queries
    if (lowerMessage.includes('battery') || lowerMessage.includes('storage')) {
      if (lowerMessage.includes('level') || lowerMessage.includes('percentage')) {
        return "Your battery storage is currently at 78% capacity. It's been charging efficiently during peak solar hours and discharging during evening peak usage. You have 1,247 charge cycles completed with 92% efficiency.";
      }
      return "Your battery system is performing well at 78% charge. It automatically charges from solar during the day and provides power during peak evening hours, saving you money on utility costs.";
    }

    // Solar queries
    if (lowerMessage.includes('solar') || lowerMessage.includes('panels')) {
      return "Your solar panels have produced 1,205 kWh this month, which is 8% higher than last month thanks to recent cleaning. Solar production typically peaks between 10 AM - 2 PM, generating up to 4.2 kW during optimal conditions.";
    }

    // Dashboard help
    if (lowerMessage.includes('dashboard') || lowerMessage.includes('widget') || lowerMessage.includes('chart')) {
      return "The dashboard shows real-time energy data through various widgets: Status cards display key metrics, gauges show voltage/current levels, the battery widget monitors storage, and charts track consumption vs solar production over time. You can click on any chart for detailed views.";
    }

    // Optimization tips
    if (lowerMessage.includes('optimize') || lowerMessage.includes('save') || lowerMessage.includes('reduce') || lowerMessage.includes('tips')) {
      return "Here are some optimization tips: 1) Schedule high-energy appliances during solar peak hours (10 AM - 2 PM), 2) Your HVAC system is using 15% more energy - consider adjusting thermostat settings, 3) Use your battery storage during 6-9 PM peak rate hours, 4) The Kitchen had unusual overnight usage - check for appliances left on.";
    }

    // Voltage/Current queries
    if (lowerMessage.includes('voltage') || lowerMessage.includes('current')) {
      return "Your current voltage is 220.5V and current is 15.2A, both within optimal ranges. Voltage typically varies between 210-230V throughout the day. The real-time gauges on your dashboard show these values with color coding: green for normal, yellow for caution, and red for issues.";
    }

    // Default response
    return "I can help you with energy consumption data, explain dashboard features, provide optimization tips, or answer questions about your solar panels, battery storage, and individual room usage. What specific information would you like to know?";
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputText,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const botResponse: Message = {
        id: messages.length + 2,
        text: generateBotResponse(inputText),
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-96 bg-white dark:bg-dark-surface rounded-xl shadow-2xl border border-gray-200 dark:border-dark-border flex flex-col z-40 transition-colors duration-300">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-border bg-blue-600 dark:bg-blue-500 text-white rounded-t-xl transition-colors duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 dark:bg-blue-400 rounded-full flex items-center justify-center">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">Energy Assistant</h3>
                <p className="text-sm opacity-90">AI-Powered Helper</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-blue-700 dark:hover:bg-blue-600 p-1 rounded transition-colors duration-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-blue-600 dark:bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-dark-card text-gray-900 dark:text-dark-text-primary'
                  }`}
                >
                  <div className="flex items-start space-x-2 mb-1">
                    {message.sender === 'bot' && <Bot className="h-4 w-4 mt-0.5 text-blue-600 dark:text-blue-400" />}
                    {message.sender === 'user' && <User className="h-4 w-4 mt-0.5 text-white" />}
                    <span className="text-xs opacity-75">{message.timestamp}</span>
                  </div>
                  <p className="text-sm">{message.text}</p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-dark-card px-4 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 dark:bg-dark-text-muted rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 dark:bg-dark-text-muted rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 dark:bg-dark-text-muted rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-dark-border">
            <div className="flex space-x-2">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about your energy usage..."
                rows={2}
                className="flex-1 border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-sm bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary placeholder-gray-500 dark:placeholder-dark-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-colors duration-300"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping}
                className="bg-blue-600 dark:bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}