# app/generation.py
# generation.py
import os
from datetime import datetime, timedelta
import matplotlib.pyplot as plt
from fpdf import FPDF
from app import influx

# Directory to save generated reports
REPORT_DIR = "reports"
os.makedirs(REPORT_DIR, exist_ok=True)

def fetch_hourly_data(node_id: int = 1):
    """
    Fetch readings and metrics for the last 1 hour.
    """
    # Last 60 minutes
    readings = influx.query_readings(node_id=node_id, minutes=60)
    avg_metrics = influx.query_average(node_id=node_id, seconds=3600)
    total_power = influx.query_total_active_power(seconds=3600)
    total_consumption = influx.query_total_consumption(seconds=3600)
    avg_pf = influx.query_avg_power_factor(seconds=3600)

    return {
        "readings": readings,
        "avg_metrics": avg_metrics,
        "total_power": total_power,
        "total_consumption": total_consumption,
        "avg_pf": avg_pf
    }


def generate_charts(data: dict, node_id: int = 1):
    """
    Create charts from InfluxDB readings.
    """
    times, voltages, currents = [], [], []

    for table in data["readings"]:
        for record in table.records:
            times.append(record["_time"])
            if record["_field"] == "voltage":
                voltages.append(record["_value"])
            elif record["_field"] == "current":
                currents.append(record["_value"])

    chart_path = os.path.join(REPORT_DIR, f"chart_node{node_id}.png")
    plt.figure(figsize=(8, 4))
    plt.plot(times, voltages, label="Voltage (V)")
    plt.plot(times, currents, label="Current (A)")
    plt.xlabel("Time")
    plt.ylabel("Value")
    plt.title(f"Voltage & Current - Node {node_id}")
    plt.legend()
    plt.tight_layout()
    plt.savefig(chart_path)
    plt.close()
    return chart_path


def generate_pdf_report(node_id: int = 1):
    """
    Fetch data, generate chart, and create PDF report.
    """
    data = fetch_hourly_data(node_id)
    chart_path = generate_charts(data, node_id)

    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", 'B', 16)
    pdf.cell(0, 10, f"Smart Meter Report - Node {node_id}", ln=True, align="C")
    pdf.ln(10)

    pdf.set_font("Arial", '', 12)
    # Average metrics
    for table in data["avg_metrics"]:
        for record in table.records:
            field = record.get_field()
            value = record.get_value()
            pdf.cell(0, 10, f"{field.capitalize()}: {value}", ln=True)

    # Total power & consumption
    total_power_val = sum([r.get_value() for t in data["total_power"] for r in t.records])
    total_consumption_val = sum([r.get_value() for t in data["total_consumption"] for r in t.records])
    avg_pf_val = sum([r.get_value() for t in data["avg_pf"] for r in t.records]) / max(len(data["avg_pf"]), 1)

    pdf.cell(0, 10, f"Total Active Power: {round(total_power_val, 3)} kW", ln=True)
    pdf.cell(0, 10, f"Total Energy Consumption: {round(total_consumption_val, 3)} kWh", ln=True)
    pdf.cell(0, 10, f"Average Power Factor: {round(avg_pf_val, 3)}", ln=True)
    pdf.ln(10)

    # Add chart
    pdf.image(chart_path, x=10, y=None, w=180)

    # Save PDF
    timestamp = datetime.utcnow().strftime("%Y-%m-%d_%H%M")
    pdf_path = os.path.join(REPORT_DIR, f"report_node{node_id}_{timestamp}.pdf")
    pdf.output(pdf_path)
    return pdf_path


# Optional: schedule reports (using schedule or cron)
if __name__ == "__main__":
    path = generate_pdf_report(node_id=1)
    print(f"Report generated at: {path}")
