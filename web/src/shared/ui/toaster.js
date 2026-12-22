import { OverlayToaster, Position } from "@blueprintjs/core";

const toasterPromise = OverlayToaster.create({ position: Position.TOP_RIGHT });

/** @param {import("@blueprintjs/core").ToastProps} props */
export async function notify(props) {
    (await toasterPromise).show(props);
}
