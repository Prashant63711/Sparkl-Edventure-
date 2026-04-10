"""
Run this script once to create the sparkl_db MySQL database.
Usage:  python create_db.py
"""
import sys
from decouple import config
import pymysql

host = config('DB_HOST', default='localhost')
port = config('DB_PORT', default=3306, cast=int)
user = config('DB_USER', default='root')
password = config('DB_PASSWORD', default='')
db_name = config('DB_NAME', default='sparkl_db')

print(f"Connecting to MySQL at {host}:{port} as '{user}'...")

try:
    conn = pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        # No 'database' param — we're creating it
    )
    with conn.cursor() as cursor:
        cursor.execute(
            f"CREATE DATABASE IF NOT EXISTS `{db_name}` "
            f"CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
        )
    conn.commit()
    conn.close()
    print(f"✅ Database '{db_name}' created (or already exists).")
    print("Now run:  python manage.py migrate")

except pymysql.err.OperationalError as e:
    print(f"❌ Error: {e}")
    print("\nCheck your .env file:")
    print(f"  DB_HOST={host}")
    print(f"  DB_PORT={port}")
    print(f"  DB_USER={user}")
    print(f"  DB_PASSWORD=<your password>")
    sys.exit(1)
