import secrets
import auth
import asyncio
import random
from datetime import date
from typing import Annotated
from uuid import uuid4
from fastapi import FastAPI, HTTPException, Query, Header
from fastapi import APIRouter, Depends
from starlette.middleware.sessions import SessionMiddleware
from fastapi.responses import Response
from fastapi.sse import EventSourceResponse, ServerSentEvent
from starlette.exceptions import HTTPException as StarletteHTTPException
from settings import settings
from problems import problem_details
from models import Page, Transaction, NoteIn, Status, TransactionIn
from data import SAMPLE_TXNS
from events import publish, subscribers

idempotent_results: dict[str, tuple[TransactionIn, Transaction]] = {}
create_lock = asyncio.Lock()

app = FastAPI(generate_unique_id_function=lambda route: route.name)

app.add_middleware(
    SessionMiddleware,
    secret_key=settings.session_secret or secrets.token_urlsafe(32),
    session_cookie="oidc_tx",
    max_age=600,
    https_only=settings.cookie_secure,
    same_site="lax",  # "strict" would drop the cookie on the way back from the provider
)
app.add_exception_handler(StarletteHTTPException, problem_details)
api = APIRouter(prefix="/api/v1", dependencies=[Depends(auth.current_session)])


def find_txn(txn_id: str) -> dict:
    for t in SAMPLE_TXNS:
        if t["id"] == txn_id:
            return t
    raise HTTPException(status_code=404, detail="Transaction not found")


@api.get("/transactions", response_model=Page[Transaction])
def list_transactions(
    status: Status | None = None,
    cursor: str | None = None,
    limit: int = Query(50, ge=1, le=100),
):
    if cursor and not cursor.startswith("txn-"):
        raise HTTPException(status_code=400, detail="Bad cursor")

    rows = sorted(
        (t for t in SAMPLE_TXNS if status is None or t["status"] == status),
        key=lambda t: t["id"],
        reverse=True,
    )
    if cursor:
        rows = [t for t in rows if t["id"] < cursor]
    page = rows[:limit]
    return Page[Transaction](
        items=[Transaction(**t) for t in page],
        next_cursor=page[-1]["id"] if len(rows) > limit else None,
    )


@api.post(
    "/transactions",
    response_model=Transaction,
    status_code=201,
    dependencies=[auth.require_role("analyst")],
)
async def create_transaction(
    body: TransactionIn, idempotency_key: Annotated[str, Header()]
):
    async with create_lock:
        if idempotency_key in idempotent_results:
            first_body, first_result = idempotent_results[idempotency_key]
            if body != first_body:
                raise HTTPException(
                    status_code=422,
                    detail="Idempotency-Key reused with a different body",
                )
            return first_result  # same key, same result, no duplicate

        await asyncio.sleep(0.5)
        txn = {
            "id": f"txn-{len(SAMPLE_TXNS) + 1:03d}",
            "counterparty": body.counterparty,
            "amount_minor": body.amount_minor,
            "currency": body.currency,
            "status": "pending",
            "booked_at": body.booked_at.isoformat(),
            "version": 1,
        }
        SAMPLE_TXNS.append(txn)
        result = Transaction(**txn)
        idempotent_results[idempotency_key] = (body, result)
        publish(result)
        return result


def check_version(txn: dict, if_match: str | None) -> None:
    """412 if the client is working from an older version. No header means no check."""
    if if_match and if_match != f'"{txn["version"]}"':
        raise HTTPException(
            status_code=412, detail="Transaction changed since you loaded it"
        )


def save(txn: dict, response: Response, **changes) -> Transaction:
    """Apply a change, bump the version, tell every open stream."""
    txn.update(changes, version=txn["version"] + 1)
    result = Transaction(**txn)
    response.headers["ETag"] = f'"{result.version}"'
    publish(result)
    return result


@api.post(
    "/transactions/{txn_id}/reconcile",
    response_model=Transaction,
    dependencies=[auth.require_role("analyst")],
)
async def reconcile(
    txn_id: str, response: Response, if_match: Annotated[str | None, Header()] = None
):
    await asyncio.sleep(0.8)
    if random.random() < 0.2:
        raise HTTPException(status_code=503, detail="Ledger busy - try again")
    txn = find_txn(txn_id)
    # Check the version first: "someone changed it" is a more useful answer than "it is not pending".
    check_version(txn, if_match)
    if txn["status"] != "pending":
        raise HTTPException(
            status_code=409, detail="Only pending transactions can be reconciled"
        )
    return save(
        txn, response, status="reconciled"
    )  # no await since the check, so nothing slipped in


@api.patch(
    "/transactions/{txn_id}",
    response_model=Transaction,
    dependencies=[auth.require_role("analyst")],
)
async def save_note(
    txn_id: str,
    body: NoteIn,
    response: Response,
    if_match: Annotated[str | None, Header()] = None,
):
    await asyncio.sleep(0.8)
    txn = find_txn(txn_id)
    check_version(txn, if_match)
    return save(txn, response, note=body.note)


async def simulate():
    """Dev only: create a random transaction so you can watch it arrive."""
    body = TransactionIn(
        counterparty=random.choice(
            ["Acme Supplies", "Globex Consulting", "Yatra Travel"]
        ),
        amount_minor=random.randint(100, 500_000),
        currency="INR",
        booked_at=date.today(),
    )
    return await create_transaction(body, idempotency_key=str(uuid4()))


@api.get("/events", response_class=EventSourceResponse)
async def events():
    queue: asyncio.Queue[Transaction] = asyncio.Queue()
    subscribers.add(queue)
    try:
        while True:
            txn = await queue.get()
            yield ServerSentEvent(
                # raw_data, because data=txn would serialise snake_case names (no by_alias).
                raw_data=txn.model_dump_json(by_alias=True),
                event="txn",
                id=f"{txn.id}:{txn.version}",
            )
    finally:
        subscribers.discard(queue)  # the browser went away


# Include routers after all the routes are declared.
app.include_router(api)
app.include_router(auth.router)

if settings.dev_tools:  # unauthenticated, so it must not exist unless you ask for it
    app.post("/dev/simulate", response_model=Transaction, status_code=201)(simulate)
