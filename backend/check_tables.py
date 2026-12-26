import sqlite3, os

# Always use database.db inside backend/database/
base_dir = os.path.dirname(__file__)
db_path = os.path.join(base_dir, "database.db")

print("Connecting to:", os.path.abspath(db_path))

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print("Tables:", tables)

conn.close()
