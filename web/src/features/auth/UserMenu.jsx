// web/src/features/auth/UserMenu.jsx
import { Button, Menu, MenuDivider, MenuItem, Popover } from "@blueprintjs/core";
import { notify } from "@/shared/ui";
import { useGetMeQuery, useLogoutMutation } from "./api.js";

export function UserMenu() {
    const { data: me } = useGetMeQuery(undefined);
    const [logout] = useLogoutMutation();
    if (!me) return null;

    async function signOut() {
        try {
            const { logoutUrl } = await logout(undefined).unwrap();
            window.location.assign(logoutUrl); // a full page load also throws away the RTK Query cache
        } catch {
            notify({ intent: "danger", message: "Could not sign out. Try again." });
        }
    }

    return (
        <Popover
            placement="bottom-end"
            content={
                <Menu>
                    <MenuDivider title={me.email} />
                    <MenuItem icon="log-out" text="Sign out" onClick={signOut} />
                </Menu>
            }
        >
            <Button variant="minimal" icon="user" text={me.name} />
        </Popover>
    );
}