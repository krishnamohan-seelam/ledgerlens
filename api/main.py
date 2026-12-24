import asyncio
import random
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from models import Page, Transaction, NoteIn, Status, TransactionIn
from data import SAMPLE_TXNS

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your dev server's origin
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["*"],
)


def find_txn(txn_id: str) -> dict:
    for t in SAMPLE_TXNS:
        if t["id"] == txn_id:
            return t
    raise HTTPException(status_code=404, detail="Transaction not found")


@app.get("/api/v1/transactions", response_model=Page[Transaction])
def list_transactions(
    status: Status | None = None,
    cursor: str | None = None,
    limit: int = Query(50, ge=1, le=100),
):
    rows = [t for t in SAMPLE_TXNS if status is None or t["status"] == status]
    # The cursor is opaque to the client. Here it is just the offset of the next row.
    try:
        start = int(cursor) if cursor else 0
    except ValueError:
        raise HTTPException(status_code=400, detail="Bad cursor")
    end = start + limit
    return Page[Transaction](
        items=[Transaction(**t) for t in rows[start:end]],
        next_cursor=str(end) if end < len(rows) else None,
    )

@app.post("/api/v1/transactions", response_model=Transaction, status_code=201)
async def create_transaction(body: TransactionIn):
    await asyncio.sleep(0.5)
    txn = {
        "id": f"txn-{len(SAMPLE_TXNS) + 1:03d}",
        "counterparty": body.counterparty,
        "amount_minor": body.amount_minor,
        "currency": body.currency,
        "status": "pending",
        "booked_at": body.booked_at.isoformat(),
    }
    SAMPLE_TXNS.append(txn)
    return Transaction(**txn)

@app.post("/api/v1/transactions/{txn_id}/reconcile", response_model=Transaction)
async def reconcile(txn_id: str):
    await asyncio.sleep(0.8)
    if random.random() < 0.2:
        raise HTTPException(status_code=503, detail="Ledger busy - try again")
    txn = find_txn(txn_id)
    if txn["status"] != "pending":
        raise HTTPException(status_code=409, detail="Only pending transactions can be reconciled")
    txn["status"] = "reconciled"  # persist it, or the next refetch brings the old status back
    return Transaction(**txn)

@app.patch("/api/v1/transactions/{txn_id}", response_model=Transaction)
async def save_note(txn_id: str, body: NoteIn):
    await asyncio.sleep(0.8)
    txn = find_txn(txn_id)
    txn["note"] = body.note
    return Transaction(**txn)
    

    
        
