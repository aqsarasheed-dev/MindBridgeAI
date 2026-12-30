import os
import json

from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

supabase = create_client(
    os.environ["EXPO_PUBLIC_SUPABASE_URL"],
    os.environ["EXPO_PUBLIC_SUPABASE_ANON_KEY"]
)

try:
    response = (
        supabase
        .table("professionals")
        .select(
            "id,full_name,profession,"
            "city,consultation_fee,is_demo"
        )
        .eq("is_demo", True)
        .execute()
    )

    print("\nSupabase connection successful!")

    print(
        "\nTotal visible demo records:",
        len(response.data)
    )

    print(
        json.dumps(
            response.data,
            indent=2,
            default=str
        )
    )

except Exception as error:
    print("\nDatabase request failed:")
    print(type(error).__name__)
    print(str(error))