import os
from dotenv import load_dotenv
load_dotenv()

def strip_quotes(val):
    if val and val.startswith('"') and val.endswith('"'):
        return val[1:-1]
    return val

# -----------------------------
# MySQL Config (for metadata)
# -----------------------------
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = strip_quotes(os.getenv("DB_PASSWORD"))
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")

SQLALCHEMY_DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

# -----------------------------
# InfluxDB Config (for timeseries)
# -----------------------------
INFLUXDB_URL = os.getenv("INFLUXDB_URL", "http://localhost:8086")
INFLUXDB_TOKEN = os.getenv("INFLUXDB_TOKEN", "nsAkhDLBPsT0Yfdl6SVKDgGz_eAcYpw7j3x0VkykTBErgp70eV_SMsUu7c2OfyCHmOBCEvrO5P6aqjDv_SIpXA==")
INFLUXDB_ORG = os.getenv("INFLUXDB_ORG", "Organisation")
INFLUXDB_BUCKET = os.getenv("INFLUXDB_BUCKET", "Bucket")

# -----------------------------
# MQTT Broker Config
# -----------------------------
MQTT_BROKER = os.getenv("MQTT_BROKER", "localhost")
MQTT_PORT = int(os.getenv("MQTT_PORT", 1883))
MQTT_TOPIC = os.getenv("MQTT_TOPIC", "esp32/test")
MQTT_CLIENT_ID = os.getenv("MQTT_CLIENT_ID", "backend_listener")

# -----------------------------
# Other configs
# -----------------------------
ANOMALY_THRESHOLD = 1.5
