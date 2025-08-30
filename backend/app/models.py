from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Node(Base):
    __tablename__ = "nodes"
    node_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    location = Column(String(100))
    description = Column(String(255))

    alerts = relationship("Alert", back_populates="node")

class User(Base):
    __tablename__ = "users"
    user_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)

class Alert(Base):
    __tablename__ = "alerts"
    alert_id = Column(Integer, primary_key=True, autoincrement=True)
    node_id = Column(Integer, ForeignKey("nodes.node_id"), nullable=False)
    timestamp = Column(DateTime, nullable=False)
    severity = Column(String(20))
    description = Column(String(255))

    node = relationship("Node", back_populates="alerts")
