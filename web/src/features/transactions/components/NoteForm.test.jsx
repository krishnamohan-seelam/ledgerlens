import { screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import { baseApi } from "@/shared/api/baseApi.js";
import { renderWithProviders } from "@/test/render.jsx";
import { server } from "@/test/server.js";
import { TransactionsPage, TxnDetailRoute } from "../routes.jsx";

async function openDrawer() {
    /** @type {(string | null)[]} */
    const sent = []; // the If-Match header of every PATCH
    server.events.on("request:start", ({ request }) => {
        if (request.method === "PATCH") sent.push(request.headers.get("if-match"));
    });
    const view = renderWithProviders(<TransactionsPage />, {
        route: "/transactions/txn-002",
        path: "/transactions",
        children: [{ path: ":txnId", element: <TxnDetailRoute /> }],
    });
    const note = await screen.findByRole("textbox", { name: "Note" });
    const save = () => view.user.click(screen.getByRole("button", { name: "Save note" }));
    return { ...view, note, save, sent };
}

/** A colleague saves a note: straight to the server, without If-Match. */
const colleagueSaves = (/** @type {string} */ text) =>
    fetch(new URL("/api/v1/transactions/txn-002", window.location.origin), {
        method: "PATCH",
        body: JSON.stringify({ note: text }),
    });

/** What a live update does to the cache. jsdom has no EventSource, so do it by hand. */
const liveUpdate = (/** @type {ReturnType<typeof renderWithProviders>["store"]} */ store) =>
    store.dispatch(baseApi.util.invalidateTags([{ type: "Txn", id: "LIST" }]));

test("a normal save sends the version as If-Match", async () => {
    const { user, note, save, sent } = await openDrawer();
    await user.type(note, "checked");
    await save();

    expect(await screen.findByText("Saved.")).toBeInTheDocument();
    expect(sent).toEqual(['"1"']);
    expect(note).toHaveValue("checked");
});

test("a conflicting save keeps the typed text, and Keep mine then succeeds", async () => {
    const { user, note, save, sent } = await openDrawer();
    await user.type(note, "mine");
    await colleagueSaves("theirs"); // no live update yet, so only the server can catch it
    await save();

    expect(await screen.findByText("Someone else changed this note")).toBeInTheDocument();
    expect(screen.getByText("theirs")).toBeInTheDocument();
    expect(note).toHaveValue("mine");
    expect(screen.getByRole("button", { name: "Save note" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Keep mine" }));
    await save();

    expect(await screen.findByText("Saved.")).toBeInTheDocument();
    expect(sent).toEqual([null, '"1"', '"2"']); // the colleague, our rejected save, our second save
});

test("Use theirs drops the draft and shows their note", async () => {
    const { user, note, store } = await openDrawer();
    await user.type(note, "mine");
    await colleagueSaves("theirs");
    liveUpdate(store);

    await user.click(await screen.findByRole("button", { name: "Use theirs" }));

    expect(note).toHaveValue("theirs");
    expect(screen.queryByText("Someone else changed this note")).not.toBeInTheDocument();
});

test("an untouched form follows the server", async () => {
    const { note, store } = await openDrawer();
    await colleagueSaves("theirs");
    liveUpdate(store);

    await waitFor(() => expect(note).toHaveValue("theirs"));
});

test("reconciling while editing is not a conflict", async () => {
    const { user, note, save, sent } = await openDrawer();
    await user.type(note, "mine");
    await user.click(screen.getByRole("button", { name: "Reconcile" }));
    // wait for the refetch that brings version 2
    await waitFor(() => expect(screen.queryByRole("button", { name: "Reconcile" })).not.toBeInTheDocument());
    await new Promise((r) => setTimeout(r, 200));
    await save();

    expect(await screen.findByText("Saved.")).toBeInTheDocument();
    expect(sent).toEqual(['"2"']);
});
