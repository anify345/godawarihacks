from supabase import create_client, Client
from app.core.config import settings


# Normal client for public/auth operations.
supabase: Client = create_client(
    settings.SUPABASE_URL,
    settings.SUPABASE_PUBLISHABLE_KEY
)

# Privileged backend client for server-side data operations.
supabase_admin: Client = create_client(
    settings.SUPABASE_URL,
    settings.SUPABASE_SECRET_KEY
)