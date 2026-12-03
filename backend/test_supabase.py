from config.supabase_client import supabase

try:
    response = supabase.table("connection_test").insert({
        "message": "Hello from Django Backend!"
    }).execute()

    print("Supabase connection successful!")
    print("Inserted data:", response.data)

except Exception as e:
    print("Connection failed:", e)