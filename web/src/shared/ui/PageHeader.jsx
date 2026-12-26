import { H2 } from "@blueprintjs/core";

/**
 * Page title on the left, page actions (buttons) on the right.
 * @param {{ title: string, actions?: import("react").ReactNode }} props
 */
export function PageHeader({ title, actions }) {
    return (
        <div className="page-header">
            <H2 style={{ margin: 0 }}>{title}</H2>
            {actions && <div className="page-header-actions">{actions}</div>}
        </div>
    );
}