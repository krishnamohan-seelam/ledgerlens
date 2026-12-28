import asyncio

from models import Transaction

# One queue per open stream. In memory, so it only works with a single API process.
subscribers: set[asyncio.Queue[Transaction]] = set()


def publish(txn: Transaction) -> None:
    for queue in subscribers:
        queue.put_nowait(txn)