# Smart Energy Management System API Documentation

## Overview

The Smart Energy Management System provides a secure REST API for Raspberry Pi devices to transmit energy monitoring data. All communications use HTTPS with API key authentication.

## Base URL

```
https://your-domain.com/api/v1
```

## Authentication

All API requests must include a valid API key in the Authorization header:

```
Authorization: Bearer YOUR_API_KEY
```

### API Key Requirements

- Minimum 32 characters
- Contains mixed case letters and numbers
- Unique per device
- Can be revoked/rotated through the web dashboard

## Endpoints

### POST /energy-data

Submit energy monitoring data from a Raspberry Pi device.

#### Headers

```
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
User-Agent: EnergyClient/1.0 (device-id)
```

#### Request Body

```json
{
  "deviceId": "rpi-kitchen-001",
  "timestamp": "2024-01-15T14:30:00.000Z",
  "voltage": 220.5,
  "current": 15.2,
  "activePower": 3354.0,
  "powerFactor": 0.95,
  "consumption": 2847.5,
  "solarProduction": 1205.0,
  "batteryPercentage": 78.5,
  "nodeData": [
    {
      "nodeId": "node-1",
      "name": "Living Room",
      "voltage": 220.2,
      "current": 5.1,
      "power": 1123.0,
      "consumption": 520.0
    },
    {
      "nodeId": "node-2", 
      "name": "Kitchen",
      "voltage": 221.1,
      "current": 8.3,
      "power": 1835.0,
      "consumption": 845.0
    }
  ]
}
```

#### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `deviceId` | string | Yes | Unique identifier for the Raspberry Pi device |
| `timestamp` | string | No | ISO 8601 timestamp (UTC). If not provided, server timestamp is used |
| `voltage` | number | Yes | Main voltage reading in volts |
| `current` | number | Yes | Main current reading in amperes |
| `activePower` | number | Yes | Active power in watts |
| `powerFactor` | number | Yes | Power factor (0.0 to 1.0) |
| `consumption` | number | Yes | Total energy consumption in kWh |
| `solarProduction` | number | No | Solar energy production in kWh |
| `batteryPercentage` | number | No | Battery charge percentage (0-100) |
| `nodeData` | array | Yes | Array of individual node measurements |

#### Node Data Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `nodeId` | string | Yes | Unique identifier for the monitoring node |
| `name` | string | Yes | Human-readable name for the node |
| `voltage` | number | Yes | Node voltage reading in volts |
| `current` | number | Yes | Node current reading in amperes |
| `power` | number | Yes | Node power in watts |
| `consumption` | number | Yes | Node energy consumption in kWh |

#### Success Response

```json
{
  "success": true,
  "data": {
    "received": true
  },
  "message": "Energy data received successfully"
}
```

#### Error Responses

##### 400 Bad Request
```json
{
  "success": false,
  "error": "Voltage must be a number"
}
```

##### 401 Unauthorized
```json
{
  "success": false,
  "error": "Invalid API key"
}
```

##### 403 Forbidden
```json
{
  "success": false,
  "error": "API key is inactive"
}
```

##### 429 Too Many Requests
```json
{
  "success": false,
  "error": "Rate limit exceeded"
}
```

## Rate Limits

- Maximum 1 request per second per API key
- Burst limit of 10 requests per minute
- Daily limit of 86,400 requests (1 per second for 24 hours)

## Security Best Practices

### For Raspberry Pi Clients

1. **Store API keys securely**
   - Use environment variables or secure config files
   - Set restrictive file permissions (600)
   - Never commit keys to version control

2. **Use HTTPS only**
   - Always verify SSL certificates
   - Never send data over unencrypted HTTP

3. **Implement proper error handling**
   - Handle authentication failures gracefully
   - Implement exponential backoff for retries
   - Log security events appropriately

4. **Keep software updated**
   - Regularly update the requests library
   - Keep Python and OS packages current
   - Monitor for security advisories

### Example Secure Configuration

```ini
# /etc/energy-client/config.ini (permissions: 600)
[api]
base_url = https://your-domain.com/api/v1/energy-data
key = AbC123XyZ789...your-64-char-api-key...MnO456PqR

[device]
id = rpi-kitchen-001
send_interval = 60
```

## Python Client Example

```python
import requests
import json
from datetime import datetime

# Configuration
API_URL = "https://your-domain.com/api/v1/energy-data"
API_KEY = "your-api-key-here"
DEVICE_ID = "rpi-001"

# Prepare headers
headers = {
    'Authorization': f'Bearer {API_KEY}',
    'Content-Type': 'application/json',
    'User-Agent': f'EnergyClient/1.0 ({DEVICE_ID})'
}

# Sample data
data = {
    "deviceId": DEVICE_ID,
    "timestamp": datetime.utcnow().isoformat() + 'Z',
    "voltage": 220.5,
    "current": 15.2,
    "activePower": 3354.0,
    "powerFactor": 0.95,
    "consumption": 2847.5,
    "nodeData": [
        {
            "nodeId": "node-1",
            "name": "Living Room",
            "voltage": 220.2,
            "current": 5.1,
            "power": 1123.0,
            "consumption": 520.0
        }
    ]
}

# Send data
try:
    response = requests.post(
        API_URL,
        headers=headers,
        json=data,
        timeout=30,
        verify=True  # Always verify SSL
    )
    
    if response.status_code == 200:
        result = response.json()
        if result['success']:
            print("Data sent successfully!")
        else:
            print(f"Server error: {result['error']}")
    else:
        print(f"HTTP {response.status_code}: {response.text}")
        
except requests.exceptions.RequestException as e:
    print(f"Request failed: {e}")
```

## Troubleshooting

### Common Issues

1. **SSL Certificate Errors**
   - Ensure system time is correct
   - Update CA certificates
   - Verify the correct API endpoint URL

2. **Authentication Failures**
   - Check API key format and validity
   - Verify key hasn't been revoked
   - Ensure proper Authorization header format

3. **Data Validation Errors**
   - Verify all required fields are present
   - Check data types match specification
   - Ensure numeric values are within reasonable ranges

4. **Rate Limiting**
   - Implement exponential backoff
   - Reduce transmission frequency if needed
   - Monitor API usage in dashboard

### Support

For technical support or API issues:
- Check the web dashboard for API key status
- Review audit logs for detailed error information
- Ensure your Raspberry Pi has stable internet connectivity
- Verify firewall settings allow HTTPS outbound connections

## Changelog

### Version 1.0
- Initial API release
- Basic energy data submission
- API key authentication
- Rate limiting implementation
- SSL/TLS encryption required