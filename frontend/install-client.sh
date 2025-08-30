#!/bin/bash

# Smart Energy Management System - Raspberry Pi Client Installer
# This script installs and configures the energy data client on Raspberry Pi

set -e

echo "🔋 Smart Energy Management System - Client Installer"
echo "=================================================="

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo "❌ This script should not be run as root. Please run as a regular user."
   exit 1
fi

# Check if running on Raspberry Pi
if ! grep -q "Raspberry Pi" /proc/cpuinfo 2>/dev/null; then
    echo "⚠️  Warning: This doesn't appear to be a Raspberry Pi"
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Update system packages
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install required packages
echo "📦 Installing required packages..."
sudo apt install -y python3 python3-pip python3-venv git curl

# Create application directory
APP_DIR="/opt/energy-client"
echo "📁 Creating application directory: $APP_DIR"
sudo mkdir -p $APP_DIR
sudo chown $USER:$USER $APP_DIR

# Create virtual environment
echo "🐍 Creating Python virtual environment..."
cd $APP_DIR
python3 -m venv venv
source venv/bin/activate

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install --upgrade pip
pip install requests configparser

# Copy client script
echo "📄 Installing client script..."
cp raspberry-pi-client.py $APP_DIR/
chmod +x $APP_DIR/raspberry-pi-client.py

# Create configuration directory
CONFIG_DIR="/etc/energy-client"
echo "⚙️  Creating configuration directory: $CONFIG_DIR"
sudo mkdir -p $CONFIG_DIR

# Create sample configuration
echo "📝 Creating sample configuration..."
sudo tee $CONFIG_DIR/config.ini > /dev/null << 'EOF'
[api]
# Your Smart Energy Management System API endpoint
base_url = https://your-domain.com/api/v1/energy-data
# Your unique API key (obtain from the web dashboard)
key = YOUR_API_KEY_HERE

[device]
# Unique identifier for this Raspberry Pi
id = rpi-001
# Data transmission interval in seconds
send_interval = 60

[sensors]
# GPIO pins for sensor connections (adjust based on your setup)
voltage_pin = 18
current_pin = 19
# Calibration factors (adjust based on your sensors)
voltage_calibration = 1.0
current_calibration = 1.0

[nodes]
# Define your energy monitoring nodes
node1_name = Living Room
node1_pin = 20
node2_name = Kitchen  
node2_pin = 21
node3_name = Bedroom
node3_pin = 22
node4_name = HVAC System
node4_pin = 23
EOF

# Set secure permissions on config file
sudo chmod 600 $CONFIG_DIR/config.ini
sudo chown $USER:$USER $CONFIG_DIR/config.ini

# Create log directory
LOG_DIR="/var/log"
echo "📋 Setting up logging..."
sudo touch $LOG_DIR/energy-client.log
sudo chown $USER:$USER $LOG_DIR/energy-client.log

# Create systemd service
echo "🔧 Creating systemd service..."
sudo tee /etc/systemd/system/energy-client.service > /dev/null << EOF
[Unit]
Description=Smart Energy Management Client
After=network.target
Wants=network.target

[Service]
Type=simple
User=$USER
Group=$USER
WorkingDirectory=$APP_DIR
Environment=PATH=$APP_DIR/venv/bin
ExecStart=$APP_DIR/venv/bin/python $APP_DIR/raspberry-pi-client.py
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd
sudo systemctl daemon-reload

# Create convenience scripts
echo "🔗 Creating convenience scripts..."

# Start script
sudo tee /usr/local/bin/energy-client-start > /dev/null << 'EOF'
#!/bin/bash
sudo systemctl start energy-client
sudo systemctl status energy-client
EOF
sudo chmod +x /usr/local/bin/energy-client-start

# Stop script
sudo tee /usr/local/bin/energy-client-stop > /dev/null << 'EOF'
#!/bin/bash
sudo systemctl stop energy-client
EOF
sudo chmod +x /usr/local/bin/energy-client-stop

# Status script
sudo tee /usr/local/bin/energy-client-status > /dev/null << 'EOF'
#!/bin/bash
sudo systemctl status energy-client
EOF
sudo chmod +x /usr/local/bin/energy-client-status

# Test script
sudo tee /usr/local/bin/energy-client-test > /dev/null << EOF
#!/bin/bash
cd $APP_DIR
source venv/bin/activate
python raspberry-pi-client.py --test
EOF
sudo chmod +x /usr/local/bin/energy-client-test

# Create update script
sudo tee /usr/local/bin/energy-client-update > /dev/null << EOF
#!/bin/bash
echo "🔄 Updating Energy Client..."
cd $APP_DIR
source venv/bin/activate
pip install --upgrade requests configparser
echo "✅ Update complete"
EOF
sudo chmod +x /usr/local/bin/energy-client-update

echo ""
echo "✅ Installation complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Edit the configuration file:"
echo "   sudo nano $CONFIG_DIR/config.ini"
echo ""
echo "2. Add your API key and configure your device settings"
echo ""
echo "3. Test the client:"
echo "   energy-client-test"
echo ""
echo "4. Start the service:"
echo "   energy-client-start"
echo ""
echo "5. Enable auto-start on boot:"
echo "   sudo systemctl enable energy-client"
echo ""
echo "📚 Available Commands:"
echo "   energy-client-start   - Start the service"
echo "   energy-client-stop    - Stop the service"
echo "   energy-client-status  - Check service status"
echo "   energy-client-test    - Send test data"
echo "   energy-client-update  - Update dependencies"
echo ""
echo "📁 Important Files:"
echo "   Config: $CONFIG_DIR/config.ini"
echo "   Logs:   $LOG_DIR/energy-client.log"
echo "   App:    $APP_DIR/"
echo ""
echo "🔐 Security Notes:"
echo "   - Configuration file has secure permissions (600)"
echo "   - Service runs as user '$USER' (not root)"
echo "   - All communications use HTTPS"
echo ""
echo "For support, visit: https://your-domain.com/docs"