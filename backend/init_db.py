import os
import sqlite3
from config import DB_PATH


def init_db():
    # Guard against overwriting an existing database (schema.sql drops tables)
    if os.path.exists(DB_PATH):
        print(
            f"Warning: Database already exists at {os.path.abspath(DB_PATH)}. "
            "Skipping initialization to protect existing data."
        )
        return

    base_dir = os.path.dirname(os.path.abspath(__file__))
    schema_path = os.path.join(base_dir, "schema.sql")

    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

    print("Initializing database at:", os.path.abspath(DB_PATH))
    print("Reading schema from:", os.path.abspath(schema_path))

    with open(schema_path, "r", encoding="utf-8") as f:
        schema = f.read()

    conn = sqlite3.connect(DB_PATH)
    try:
        cursor = conn.cursor()
        cursor.executescript(schema)
        conn.commit()
    finally:
        conn.close()

    print("Database initialized successfully!")


if __name__ == "__main__":
    init_db()
