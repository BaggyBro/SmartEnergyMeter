
from fastapi import FastAPI, Depends
from fastapi.responses import FileResponse, Response
from fastapi.middleware.cors import CORSMiddleware
import threading
import paho.mqtt.client as mqtt
import json
import re
import os
from dotenv import load_dotenv
load_dotenv()

from sqlalchemy.orm import Session
from app import database, models, config, influx, generation

# Create tables in MySQL (for nodes only now)
models.Base.metadata.create_all(bind=database.engine)


# Ensure a default node exists
def ensure_default_node():
    db = database.SessionLocal()
    try:
        node = db.query(models.Node).filter_by(node_id=1).first()
        if not node:
            node = models.Node(
                node_id=1,
                name="Demo Node",
                location="Lab",
                description="Default node for MQTT testing"
            )
            db.add(node)
            db.commit()
            print("Inserted default node with node_id=1")
    finally:
        db.close()

ensure_default_node()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)
# Dependency for DB
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ------------------ MQTT Callbacks ------------------ #
def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(f"Connected to MQTT broker (client_id={client._client_id.decode()})")
        client.subscribe(config.MQTT_TOPIC)    # energy data topic
        client.subscribe("esp32/battery")      # solar battery topic
        print(f"Subscribed to topics: {config.MQTT_TOPIC}, esp32/battery")
    else:
        print("Failed to connect, return code:", rc)

def on_message(client, userdata, msg):
    try:
        topic = msg.topic
        payload_str = msg.payload.decode()

        if topic == config.MQTT_TOPIC:
            payload = json.loads(payload_str)
            print(f"[{topic}] Received JSON: {payload}")
            mapped_payload = {
                "apparent_power_va": payload.get("Apparent_VA"),
                "reactive_power_q": payload.get("Q_raw"),
                "active_power_w": payload.get("Power_W_est"),
                "power_factor": payload.get("PF_est"),
                "frequency_hz": payload.get("Freq_raw", 0) / 100.0,
                "voltage_v": payload.get("Urms_V"),
                "current_a": payload.get("Irms_A"),
                "p_raw": payload.get("P_raw"),
            }
            influx.save_reading_to_influx(mapped_payload)

        elif topic == "esp32/battery":
            print(f"[{topic}] Received raw: {payload_str}")
            match = re.search(r"Percentage=([\d.]+)%", payload_str)
            if match:
                percentage = float(match.group(1))
                influx.save_solar_battery_percentage(percentage)
                print(f"Saved solar battery percentage: {percentage}%")

    except Exception as e:
        print("Error handling MQTT message:", e)

# Start MQTT in a background thread
def mqtt_thread():
    client = mqtt.Client(client_id=config.MQTT_CLIENT_ID, protocol=mqtt.MQTTv311)
    client.on_connect = on_connect
    client.on_message = on_message
    client.connect(config.MQTT_BROKER, config.MQTT_PORT, 60)
    client.loop_start()

threading.Thread(target=mqtt_thread, daemon=True).start()

# ------------------ API Routes ------------------ #
@app.get("/")
async def root():
    return {"message": "FastAPI MQTT hybrid backend running"}

@app.get("/nodes")
def get_nodes(db: Session = Depends(get_db)):
    nodes = db.query(models.Node).all()
    print(f"Fetched nodes from DB: {nodes}")  # Debug print
    if not nodes:
        return []
    return [
        {
            "node_id": node.node_id,
            "name": node.name,
            "location": node.location,
            "description": node.description
        }
        for node in nodes
    ]

@app.get("/readings")
def get_readings(node_id: int = 1):
    results = influx.query_readings(node_id, minutes=5)
    readings = []
    for table in results:
        for record in table.records:
            readings.append({
                "time": record["_time"].isoformat(),
                "field": record.get_field(),
                "value": record.get_value()
            })
    return readings

@app.get("/metrics/average")
def get_average_metrics(node_id: int = 1):
    results = influx.query_average(str(node_id), seconds=30)
    averages = {}
    for table in results:
        for record in table.records:
            field = record.values.get("_field")
            value = record.values.get("_value")
            if field == "voltage":
                averages["voltage_avg"] = round(float(value), 3)
            elif field == "current":
                averages["current_avg"] = round(float(value), 3)
            elif field == "active_power":
                averages["active_power_avg"] = round(float(value), 3)
            elif field == "apparent_power":
                averages["apparent_power_avg"] = round(float(value), 3)

    sum_results = influx.query_sum_active_power(seconds=30)
    total_active_power = sum(
        float(record.values["_value"])
        for table in sum_results
        for record in table.records
        if record.values.get("_value") is not None
    )

    return {
        "voltage_avg": averages.get("voltage_avg"),
        "current_avg": averages.get("current_avg"),
        "active_power_avg": averages.get("active_power_avg"),
        "apparent_power_avg": averages.get("apparent_power_avg"),
        "active_power_sum": round(total_active_power, 3),
    }

@app.get("/energy_overview")
def get_energy_overview(node_id: int = 1):
    """
    Return energy data for the last 24 hours for charting (timestamp, consumption, production).
    """
    results = influx.query_readings(node_id, minutes=1440)  # 24h
    chart_data = []
    for table in results:
        for record in table.records:
            chart_data.append({
                "time": record["_time"].isoformat(),
                "field": record.get_field(),
                "value": record.get_value()
            })
    return chart_data

@app.get("/metrics/total_consumption")
def get_total_consumption():
    results = influx.query_sum_active_power(seconds=30)
    total = sum(
        float(record.values["_value"])
        for table in results
        for record in table.records
        if record.values.get("_value") is not None
    )
    return {"total_kwh": round(total, 3)}

@app.get("/metrics/total_power")
def get_total_power():
    results = influx.query_total_active_power(seconds=30)
    total = sum(
        float(record.values["_value"])
        for table in results
        for record in table.records
        if record.values.get("_value") is not None
    )
    return {"total_power_kw": round(total, 3)}

@app.get("/metrics/avg_pf")
def get_avg_pf():
    results = influx.query_avg_power_factor(seconds=30)
    avg_pf_vals = [
        float(record.values["_value"])
        for table in results
        for record in table.records
        if record.values.get("_value") is not None
    ]
    avg_pf = sum(avg_pf_vals)/len(avg_pf_vals) if avg_pf_vals else None
    return {"avg_pf": round(avg_pf, 3) if avg_pf is not None else None}

@app.get("/reports/generate")
def generate_report(node_id: int = 1):
    """
    Generate PDF report for the last hour and return the file.
    """
    try:
        pdf_path = generation.generate_pdf_report(node_id=node_id)
        response = FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename=os.path.basename(pdf_path)
        )
        # ✅ Force CORS headers for browsers
        response.headers["Access-Control-Allow-Origin"] = "http://localhost:3000"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Expose-Headers"] = "Content-Disposition"
        return response
    except Exception as e:
        return Response(content=str(e), media_type="application/json", status_code=500)

import schedule
import time

def scheduled_report():
    try:
        generation.generate_pdf_report(node_id=1)
        print("Hourly report generated!")
    except Exception as e:
        print("Error generating scheduled report:", e)

schedule.every().hour.do(scheduled_report)

def run_scheduler():
    while True:
        schedule.run_pending()
        time.sleep(60)

threading.Thread(target=run_scheduler, daemon=True).start()

from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from passlib.context import CryptContext
# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

# User registration endpoint
@app.post("/register")
def register_user(name: str, email: str, password: str, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter_by(email=email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = get_password_hash(password)
    user = models.User(name=name, email=email, password=hashed_pw)
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": "User registered", "user_id": user.user_id}

# User login endpoint
@app.post("/login")
def login_user(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter_by(email=form_data.username).first()
    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Login successful", "user_id": user.user_id, "name": user.name, "email": user.email}
