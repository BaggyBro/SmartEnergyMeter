# main_fedora.py
import time
import json
import math
import paho.mqtt.client as mqtt

# MQTT broker (localhost)
MQTT_SERVER = "localhost"
MQTT_PORT = 1883
MQTT_CLIENT_ID = "fedora_demo_client"
MQTT_TOPIC = "esp32/test"

# Helpers to round to typical meter-like precision
def r2(x): return float(f"{x:.2f}")
def r3(x): return float(f"{x:.3f}")
def r1(x): return float(f"{x:.1f}")

def make_demo_reading(t):
    vrms = 230.0 + (0.5 if (t // 2) % 2 == 0 else -0.5)
    irms = 2.500 + (0.150 if (t // 3) % 2 == 0 else -0.150)
    pf   = 0.950 + (0.010 if (t // 5) % 2 == 0 else -0.010)
    pf   = max(-1.0, min(1.0, pf))
    freq = 50.00 + (0.02 if (t // 4) % 2 == 0 else -0.02)
    phase = -5.0 + (0.2 if (t // 6) % 2 == 0 else -0.2)

    s_kva = (vrms * irms) / 1000.0
    p_kw  = s_kva * pf
    q_kvar = math.sqrt(max(s_kva*s_kva - p_kw*p_kw, 0.0))

    s_kva  = min(max(s_kva, 0.0), 32.767)
    p_kw   = min(max(p_kw, -32.768), 32.767)
    q_kvar = min(max(q_kvar, 0.0), 32.767)

    return {
        "vrms": r2(vrms),
        "irms": r3(irms),
        "p_kw": r3(p_kw),
        "q_kvar": r3(q_kvar),
        "s_kva": r3(s_kva),
        "freq_hz": r2(freq),
        "pf": r3(pf),
        "phase_deg": r1(phase)
    }

def main():
    # Create MQTT client using the new v2.x constructor
    client = mqtt.Client(client_id=MQTT_CLIENT_ID, protocol=mqtt.MQTTv311)
    
    # Connect to broker
    client.connect(MQTT_SERVER, MQTT_PORT, 60)
    print("Connected to MQTT broker at localhost")

    t = 0
    while True:
        try:
            reading = make_demo_reading(t)
            payload = json.dumps(reading)
            client.publish(MQTT_TOPIC, payload)
            print("Published JSON:", payload)
            t += 1
            time.sleep(1)  # send every 1 second
        except KeyboardInterrupt:
            print("Exiting...")
            break
        except Exception as e:
            print("Publish error:", e)
            time.sleep(2)

if __name__ == "__main__":
    main()
