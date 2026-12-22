import asyncio
import random
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import Page, Transaction, NoteIn
from data import NOTES,SAMPLE_TXNS

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your dev server's origin
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["*"],
)


@app.get("/api/v1/transactions", response_model=Page[Transaction])
def list_transactions():
    items = [Transaction(**t) for t in SAMPLE_TXNS]
    return Page[Transaction](items=items, next_cursor=None)

@app.post("/api/v1/transactions/{txn_id}/reconcile")
async def reconcile(txn_id:str):
    await asyncio.sleep(0.8)
    if random.random() < 0.2:
        raise HTTPException(status_code=503, detail ="Ledger busy - try again")
    return {"id": txn_id, "status": "reconciled"}

@app.patch("/api/v1/transactions/{txn_id}")
async def save_note(txn_id:str, body:NoteIn):
    await asyncio.sleep(0.8)
    NOTES[txn_id] = body.note
    return {"id":txn_id, "note": body.note}
    

    
        
