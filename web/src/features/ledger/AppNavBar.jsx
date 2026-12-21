import { Navbar, Alignment, Switch } from "@blueprintjs/core";

/**
 * App title and dark-mode switch.
 * @param {{ dark: boolean, onToggleDark: () => void }} props
 */
export default function AppNavBar({ dark, onToggleDark }) {
  return (
    <Navbar>
      <Navbar.Group align={Alignment.START}>
        <Navbar.Heading>LedgerLens</Navbar.Heading>
      </Navbar.Group>
      <Navbar.Group align={Alignment.END}>
        <Switch checked={dark} label="Dark" onChange={onToggleDark} />
      </Navbar.Group>
    </Navbar>
  );
}
