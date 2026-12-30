import { useEffect } from "react";
import { NavLink, Outlet } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { Alignment, Classes, Navbar, Switch } from "@blueprintjs/core";
import { UserMenu } from "@/features/auth/index.js";
import { DateRangeBadge }from "@/features/transactions/index.js";
import { darkToggled, saveDark, selectDark } from "./themeSlice.js";

/** @param {{ isActive: boolean }} state */
const navClass = ({ isActive }) =>
    `${Classes.BUTTON} ${Classes.MINIMAL}${isActive ? ` ${Classes.ACTIVE}` : ""}`;

/** The shell shared by every page: navbar on top, the current route below. */
export function AppLayout() {
    const dark = useSelector(selectDark);
    const dispatch = useDispatch();

    // Classes.DARK on <body>, not on a wrapper div: Blueprint portals (Drawer, Dialog, Toaster, Popover)
    // render as children of <body>, so they pick up the theme without being told.
    useEffect(() => {
        document.body.classList.toggle(Classes.DARK, dark);
        saveDark(dark);
    }, [dark]);

    return (
        <div className="app">
            <Navbar>
                <Navbar.Group align={Alignment.START}>
                    <Navbar.Heading>LedgerLens</Navbar.Heading>
                    <NavLink to="/transactions" className={navClass}>Transactions</NavLink>
                    <NavLink to="/accounts" className={navClass}>Accounts</NavLink>
                </Navbar.Group>
                <Navbar.Group align={Alignment.END}>
                    <DateRangeBadge />
                    <Navbar.Divider />
                    <Switch checked={dark} label="Dark" onChange={() => dispatch(darkToggled())} style={{ margin: 0 }} />
                    <Navbar.Divider />
                    <UserMenu />
                </Navbar.Group>
            </Navbar>
            <main className="app-main">
                <Outlet />
            </main>
        </div>
    );
}