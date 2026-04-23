import os
from sqlalchemy import create_engine
from sqlalchemy.sql import text

DATABASE_URL = "mysql+pymysql://root:Mandip%402005@localhost:3306/"
engine = create_engine(DATABASE_URL)

try:
    with engine.connect() as conn:
        conn.execute(text("CREATE DATABASE IF NOT EXISTS jobportal;"))
        print("Database jobportal created or already exists.")
except Exception as e:
    print(f"Error: {str(e)}")
