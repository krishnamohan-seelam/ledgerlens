from typing import Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

T = TypeVar("T")

Currency = Literal["INR", "USD", "EUR"]
Status = Literal["pending", "reconciled", "void"]


class CamelModel(BaseModel):
    # Python fields are snake_case, but the JSON uses camelCase like the Zod schemas.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Transaction(CamelModel):
    id: str
    amount_minor: int
    currency: Currency
    status: Status
    booked_at: str
    counterparty: str | None = None


class Account(CamelModel):
    id: int
    name: str
    currency: Currency
    balance_minor: int


class Page(CamelModel, Generic[T]):
    items: list[T]
    next_cursor: str | None = None

class NoteIn(CamelModel):
    note:str