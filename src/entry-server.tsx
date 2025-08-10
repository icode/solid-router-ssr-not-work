import {renderToStream, getAssets, HydrationScript} from 'solid-js/web';
import render, {HtmlRender} from "./ssr/renderer";
import App from "@/app";

const ssrRenderer: render = (ctx) => {
    renderToStream(() => (
        <html lang="zh">
        <head>
            <meta charset="utf-8"/>
            <meta name="viewport" content="width=device-width, initial-scale=1"/>
            <meta name="theme-color" content="#000000"/>
            <HtmlRender texts={[getAssets()]}/>
            <HydrationScript />
        </head>
        <body>
        <noscript>您需要启用JavaScript才能运行此应用程序。</noscript>
        <div id="root">
            <App url={ctx.url()}/>
        </div>
        <HtmlRender texts={ctx.scripts()}/>
        </body>
        </html>
    ), ctx).pipe(ctx);
};

export default ssrRenderer;