import JsContext from "@tusu/core/ssr/context";
import {ssr} from "solid-js/web";
import {JSX} from "solid-js";

export function HtmlRender(props: { texts: string[] }) {
    return ssr(props.texts.join("")) as unknown as JSX.Element
}

declare type render = (ctx: JsContext) => void;
export default render;