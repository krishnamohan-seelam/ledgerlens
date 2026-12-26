import { NonIdealState } from "@blueprintjs/core";
import { PageHeader } from "@/shared/ui";

// Placeholder: the API has no accounts endpoint yet. The route still proves the structure:
// its own feature folder, its own lazy chunk, and the shared design layer.
export function AccountsPage() {
    return (
        <>
            <PageHeader title="Accounts" />
            <NonIdealState
                icon="bank-account"
                title="No accounts yet"
                description="The API has no /accounts endpoint. This page fills in once it does."
            />
        </>
    );
}