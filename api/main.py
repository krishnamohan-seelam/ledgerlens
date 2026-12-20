from datetime import datetime, timedelta, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from models import Page, Transaction

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your dev server's origin
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/v1/transactions", response_model=Page[Transaction])
def list_transactions():
    now = datetime.now(timezone.utc)
    items = [
        Transaction(
            id=i,
            amount_minor=(i + 1) * 12_500,
            currency=["INR", "USD", "EUR"][i % 3],
            status=["pending", "reconciled", "void"][i % 3],
            booked_at=(now - timedelta(days=i)).isoformat(),
            counter_party=f"Vendor {i}" if i % 2 == 0 else None,
        )
        for i in range(20)
    ]
    return Page[Transaction](items=items, next_cursor=None)
