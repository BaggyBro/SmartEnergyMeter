def query_sum_active_power(seconds: int = 30):
    query = f'''
    from(bucket: "{config.INFLUXDB_BUCKET}")
      |> range(start: -{seconds}s)
      |> filter(fn: (r) => r["_measurement"] == "energy_data")
      |> filter(fn: (r) => r["_field"] == "active_power")
      |> sum()
    '''
    return query_api.query(org=config.INFLUXDB_ORG, query=query)
from influxdb_client import InfluxDBClient, Point, WritePrecision
from influxdb_client.client.write_api import SYNCHRONOUS
from app import config
from datetime import datetime

# Create InfluxDB client
influx_client = InfluxDBClient(
    url=config.INFLUXDB_URL,
    token=config.INFLUXDB_TOKEN,
    org=config.INFLUXDB_ORG
)

write_api = influx_client.write_api(write_options=SYNCHRONOUS)
query_api = influx_client.query_api()

def save_reading_to_influx(payload: dict):
    """Save incoming MQTT payload to InfluxDB"""
    point = (
        Point("energy_data")
        .tag("node_id", str(payload.get("node_id", 1)))
        .field("voltage", float(payload.get("voltage_v", 0)))
        .field("current", float(payload.get("current_a", 0)))
        .field("active_power", float(payload.get("active_power_w", 0)))
        .field("apparent_power", float(payload.get("apparent_power_va", 0)))
        .field("reactive_power", float(payload.get("reactive_power_q", 0)))
        .field("pf", float(payload.get("power_factor", 0)))
        .field("frequency", float(payload.get("frequency_hz", 0)))
        .field("p_raw", float(payload.get("p_raw", 0)))
        .time(datetime.utcnow(), WritePrecision.NS)
    )
    write_api.write(bucket=config.INFLUXDB_BUCKET, org=config.INFLUXDB_ORG, record=point)

def save_solar_battery_percentage(percentage: float):
    """Save solar battery percentage (from esp32/battery)"""
    point = (
        Point("solar_battery")
        .tag("node_id", "solar_battery")
        .field("percentage", percentage)
        .time(datetime.utcnow(), WritePrecision.NS)
    )
    write_api.write(bucket=config.INFLUXDB_BUCKET, org=config.INFLUXDB_ORG, record=point)

# Queries
def query_average(node_id: int, seconds: int = 30):
    query = f'''
    from(bucket: "{config.INFLUXDB_BUCKET}")
        |> range(start: -{seconds}s)
        |> filter(fn: (r) => r["_measurement"] == "energy_data")
        |> filter(fn: (r) => r["node_id"] == "{node_id}")
        |> mean()
        |> keep(columns: ["_field", "_value"])
    '''
    return query_api.query(org=config.INFLUXDB_ORG, query=query)

def query_readings(node_id: int, minutes: int = 5):
    query = f'''
    from(bucket: "{config.INFLUXDB_BUCKET}")
      |> range(start: -{minutes}m)
      |> filter(fn: (r) => r["_measurement"] == "energy_data")
      |> filter(fn: (r) => r["node_id"] == "{node_id}")
      |> sort(columns: ["_time"], desc: true)
    '''
    return query_api.query(org=config.INFLUXDB_ORG, query=query)

def query_total_consumption(seconds: int = 30):
    query = f'''
    from(bucket: "{config.INFLUXDB_BUCKET}")
      |> range(start: -{seconds}s)
      |> filter(fn: (r) => r["_measurement"] == "energy_data")
      |> filter(fn: (r) => r["_field"] == "power")
      |> integral(unit: 1h)
      |> group()
      |> sum()
    '''
    return query_api.query(org=config.INFLUXDB_ORG, query=query)

def query_total_active_power(seconds: int = 30):
    query = f'''
    from(bucket: "{config.INFLUXDB_BUCKET}")
      |> range(start: -{seconds}s)
      |> filter(fn: (r) => r["_measurement"] == "energy_data")
      |> filter(fn: (r) => r["_field"] == "power")
      |> sum()
    '''
    return query_api.query(org=config.INFLUXDB_ORG, query=query)

def query_avg_power_factor(seconds: int = 30):
    query = f'''
    from(bucket: "{config.INFLUXDB_BUCKET}")
      |> range(start: -{seconds}s)
      |> filter(fn: (r) => r["_measurement"] == "energy_data")
      |> filter(fn: (r) => r["_field"] == "pf")
      |> mean()
    '''
    return query_api.query(org=config.INFLUXDB_ORG, query=query)
