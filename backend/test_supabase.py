from config.supabase_client import supabase


def test_supabase_connection():
    if supabase is None:
        print("Supabase is not configured.")
        return False

    try:
        supabase.auth.get_session()
        print("Supabase client connection initialized successfully.")
        return True
    except Exception as error:
        print("Supabase connection failed:", error)
        return False


if __name__ == "__main__":
    test_supabase_connection()